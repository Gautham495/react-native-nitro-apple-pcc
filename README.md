<a href="https://gauthamvijay.com">
  <picture>
    <img alt="react-native-nitro-apple-pcc" src="./docs/img/banner.png" />
  </picture>
</a>

# react-native-nitro-apple-pcc

**React Native Nitro Module** for **Apple Private Cloud Compute**: call Apple's server-side Foundation Model from React Native, with a **32K-token context window** and **reasoning levels**, without API keys or a backend of your own.

## 🎥 Demo

<table>
  <tr>
    <th align="center">🍏 iOS Demo</th>
  </tr>
  <tr>
    <td align="center">
    <img src="./docs/img/iOS.png" width="300" alt="Demo img" />
    </td>
  </tr>
</table>

---

> [!NOTE]
>
> - Private Cloud Compute (PCC) is the server-based Apple Intelligence model in the Foundation Models framework (iOS 27+). It uses the same session API as the on-device model, with a larger context window and stronger reasoning.
> - This library is PCC-only on purpose. It does not wrap the on-device `SystemLanguageModel`.
>
> **What you get out of the box:**
>
> - One-shot `respond()` and streaming `streamResponse()`
> - Reasoning levels: `light`, `moderate`, `deep`
> - Availability check with a reason when PCC can't be used
> - Daily quota state, plus Apple's system UI for raising the limit
> - Token usage per response and per session, including reasoning tokens
> - `cancel()` for requests in flight, `dispose()` to release the native session
> - A stable error code on every failure, read with `getPccErrorCode(error)`
>
> **What this library does NOT do** (by design):
>
> - Structured output (`Generable`), tool calling, image prompts or transcript persistence. Not in 0.1.
> - Android. PCC is an Apple service; the Android side is a stub that reports `unsupported-platform`.
> - Get you the entitlement. Apple grants `com.apple.developer.private-cloud-compute` on request. See [Accessing Private Cloud Compute](https://developer.apple.com/private-cloud-compute/).

---

## 📦 Installation

```bash
npm install react-native-nitro-apple-pcc react-native-nitro-modules
```

> [!IMPORTANT]
>
> - **Xcode 27 or later** is needed to build with PCC support. With an older Xcode the library compiles to a stub that reports `unsupported-os`.
> - **iOS 27 or later** is needed at runtime. The pod installs from iOS 16.1, and on iOS 16.1 – 26 every call reports `unsupported-os` or rejects with `not-available`.
> - **A physical device that supports Apple Intelligence**: iPhone 15 Pro, iPhone 15 Pro Max, any iPhone 16 or later, iPhone Air or iPhone Duo. PCC does not work in the Simulator. See [What you'll see where](#-what-youll-see-where).
> - **Android**: stubbed. `availability()` resolves with `unsupported-platform`.
> - Requires `react-native-nitro-modules` 0.37 or later.

---

## 🔑 Setup: the entitlement

PCC is gated by the managed entitlement **`com.apple.developer.private-cloud-compute`**.

1. Check eligibility and request it at [developer.apple.com/private-cloud-compute](https://developer.apple.com/private-cloud-compute/).
2. Once Apple assigns it to your account, open your app target in Xcode, go to **Signing & Capabilities**, click **+ Capability** and add **Private Cloud Compute**. With automatic signing on, Xcode writes the entitlement and regenerates the provisioning profile.

   You can also turn it on for the App ID under Certificates, Identifiers & Profiles → Identifiers, and add the key to `ios/<YourApp>/<YourApp>.entitlements` yourself:

   ```xml
   <key>com.apple.developer.private-cloud-compute</key>
   <true/>
   ```

A development build from Xcode to your own device is enough for testing. TestFlight and ad hoc builds work too.

> [!WARNING]
>
> Developers on Apple's forums report that calling PCC from a build **without** the entitlement crashes the app (`fatalError`) rather than throwing, and that availability still reads as available in that state. An app cannot read its own entitlements on iOS, so this library cannot detect it for you. Make sure the entitlement is in every build that can reach `createSession()`.

---

## ⚙️ Basic Usage

```tsx
import { ApplePcc, getPccErrorCode } from 'react-native-nitro-apple-pcc';

// 1. Check availability first.
const { status, message } = await ApplePcc.availability();

if (status !== 'available') {
  // 'device-not-eligible' | 'system-not-ready' | 'unsupported-os'
  // | 'unsupported-platform' | 'unknown'
  console.log('PCC unavailable:', status, message);
  return;
}

// 2. Create a session. It keeps the conversation, so later prompts see earlier turns.
const session = ApplePcc.createSession({
  instructions:
    'You are a meeting-notes assistant. Extract action items and decisions.',
});

try {
  // 3. Ask.
  const { text, usage } = await session.respond(
    'Summarise this transcript:\n\n' + transcript,
    { reasoningLevel: 'deep' }
  );
  console.log(text);
  console.log(`${usage.inputTokens} in / ${usage.outputTokens} out`);
} catch (error) {
  if (getPccErrorCode(error) === 'quota-limit-reached') {
    // Show your "daily limit reached" UI.
  } else {
    throw error;
  }
} finally {
  // 4. Release the native session.
  session.dispose();
}
```

`availability()` reporting `available` does not guarantee the next request succeeds. Quota and network problems only show up when you make the request, so always handle the rejection.

---

## 📈 Streaming

```tsx
const session = ApplePcc.createSession();

const { text } = await session.streamResponse(
  prompt,
  (delta, isReplacement) => {
    setLiveText((previous) => (isReplacement ? delta : previous + delta));
  },
  { reasoningLevel: 'moderate' }
);

session.dispose();
```

`onDelta` receives only the new text, and `isReplacement` is `false`: append it. If the model ever rewrites text it already sent, `onDelta` receives the whole text so far with `isReplacement` set to `true`: replace what you have.

A stream can end without ever calling `onDelta`, so drive your loading state from the returned promise, not from the first delta.

Call `session.cancel()` to stop a request in flight. Its promise rejects with `cancelled`.

---

## 📊 Quota and the upgrade prompt

PCC gives each person a daily request limit. People can raise it by upgrading iCloud+. Apple exposes only coarse states: there is no count of requests used or left.

```tsx
const quota = await ApplePcc.quotaUsage();

if (quota.isLimitReached) {
  // Show your "limit reached" message.
} else if (quota.isApproachingLimit) {
  // Show a soft warning.
}

if (quota.canSuggestLimitIncrease) {
  // Presents Apple's system UI with the upgrade options.
  await ApplePcc.showLimitIncreaseSuggestion();
}

if (quota.resetDate !== undefined) {
  console.log('Quota refreshes at', new Date(quota.resetDate));
}
```

Reaching the quota is not rate limiting: retrying does not help. The person waits for the reset or upgrades.

To test these paths without spending real quota, use Xcode: **Product → Scheme → Edit Scheme → Run → Options → Simulated Apple Foundation Models Availability**, and pick "Approaching Quota Usage Limit" or "Quota Usage Limit Reached".

---

## 🧠 Overview

| Feature                | API                                                          |
| ---------------------- | ------------------------------------------------------------ |
| Availability           | `ApplePcc.availability()`                                    |
| Context size           | `ApplePcc.getContextSize()`                                  |
| Supported languages    | `ApplePcc.getSupportedLanguages()`, `supportsLocale(locale)` |
| Quota state            | `ApplePcc.quotaUsage()`                                      |
| Upgrade prompt         | `ApplePcc.showLimitIncreaseSuggestion()`                     |
| Sessions               | `ApplePcc.createSession({ instructions })`                   |
| One-shot response      | `session.respond(prompt, options)`                           |
| Streaming response     | `session.streamResponse(prompt, onDelta, options)`           |
| Cancel                 | `session.cancel()`                                           |
| Release native session | `session.dispose()`                                          |
| Session state          | `session.id`, `session.isResponding`, `session.usage`        |
| Error code             | `getPccErrorCode(error)`                                     |

### Options for `respond` and `streamResponse`

| Option                  | Type                              | Notes                        |
| ----------------------- | --------------------------------- | ---------------------------- |
| `reasoningLevel`        | `'light' \| 'moderate' \| 'deep'` | Apple's default when omitted |
| `maximumResponseTokens` | `number`                          | Whole number, at least 1     |
| `temperature`           | `number`                          | Finite, at least 0           |

### Usage

`usage` on a result covers that response; `session.usage` is the running total.

| Field               | Meaning                                   |
| ------------------- | ----------------------------------------- |
| `inputTokens`       | Tokens sent to the model, cached included |
| `cachedInputTokens` | The part of the input served from cache   |
| `outputTokens`      | Tokens generated, reasoning included      |
| `reasoningTokens`   | The part of the output spent on reasoning |
| `totalTokens`       | Input plus output                         |

---

## 🧪 Reasoning levels

| Level        | When to use                                                    |
| ------------ | -------------------------------------------------------------- |
| `'light'`    | Quick replies, simple extraction, classification               |
| `'moderate'` | Apple's suggested starting point                               |
| `'deep'`     | Multi-step problems with competing constraints, long documents |

Deeper reasoning is slower and spends more of the context window on reasoning text. That text is not part of the response; `usage.reasoningTokens` tells you how much it cost.

---

## 🧩 Error codes

Native errors reach JavaScript as a message only, so the code travels inside the message as `[pcc/<code>]`. Read it with `getPccErrorCode(error)`, which returns `undefined` for errors that did not come from this library.

| Code                      | Meaning                                                              |
| ------------------------- | -------------------------------------------------------------------- |
| `'not-available'`         | PCC can't be used here: iOS 26 or earlier, an older SDK, or Android  |
| `'invalid-argument'`      | An option was out of range                                           |
| `'disposed'`              | The session was already disposed                                     |
| `'cancelled'`             | `cancel()` or `dispose()` stopped the request                        |
| `'concurrent-requests'`   | The session is already responding. One request per session at a time |
| `'quota-limit-reached'`   | The daily quota is used up. Check `quotaUsage().resetDate`           |
| `'network-failure'`       | The network request to PCC failed                                    |
| `'service-unavailable'`   | PCC can't serve the request right now                                |
| `'context-size-exceeded'` | The prompt plus earlier turns no longer fit the context window       |
| `'rate-limited'`          | Too many requests in a short time                                    |
| `'guardrail-violation'`   | The prompt or the response tripped a safety guardrail                |
| `'refusal'`               | The model declined to answer                                         |
| `'unsupported-language'`  | The language or locale isn't supported                               |
| `'unsupported-request'`   | The request used something this model doesn't support                |
| `'timeout'`               | The request timed out                                                |
| `'unknown'`               | Anything else. The message has the detail                            |

---

## 🔎 What you'll see where

Results from running the example app:

| Where you run it                                        | What happens                                                                                                                                                   |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **iOS 27 Simulator**                                    | `availability()` reports `available`, with a message that the Simulator is not supported. Every request rejects with `unknown` (`LanguageModelError error -1`) |
| **iPhone without Apple Intelligence** (iPhone 12, etc.) | `availability()` reports `device-not-eligible`                                                                                                                 |
| **iPhone on iOS 26 or earlier**                         | `availability()` reports `unsupported-os`                                                                                                                      |
| **Android**                                             | `availability()` reports `unsupported-platform`                                                                                                                |
| **Supported iPhone on iOS 27, with the entitlement**    | `available`, and requests return responses                                                                                                                     |

The Simulator row is the one that catches people: the status reads `available`, the context size and quota load, and then the request fails. Xcode's console shows `Inference provider has not implemented requestStream` when this happens. Nothing is wrong with your setup. Run on a device.

A device also has to have Apple Intelligence turned on, with the device language and Siri language set to the same supported language.

---

## 📱 Example app

`example/src/App.tsx` exercises the whole API on one screen: availability, context size, quota state, reasoning level, streaming and one-shot responses, cancel, token usage and error codes. On Android and on unsupported iPhones it shows a single centred message with the reason.

```bash
cd example
npm install
npx pod-install
npx react-native run-ios --device   # a physical iPhone
npx react-native run-android        # shows the "not available" screen
```

---

## 🧩 Supported Platforms

| Platform           | Status                                           |
| ------------------ | ------------------------------------------------ |
| **iOS 27+ device** | ✅ Supported, on iPhones with Apple Intelligence |
| **iOS 16.1 – 26**  | ⚠️ Installs; reports `unsupported-os`            |
| **iOS Simulator**  | ❌ PCC does not currently work in the Simulator  |
| **Android**        | ⚠️ Stub; reports `unsupported-platform`          |

---

## 🤝 Contributing

Contributions are welcome.

```bash
npm install
npm run specs      # typecheck, then generate the native bindings with nitrogen
```

Testing on iOS needs a physical device on iOS 27 or later and an Apple Developer account with the PCC entitlement.

---

## 🪪 License

MIT © [**Gautham Vijayan**](https://gauthamvijay.com)

---

Made with ❤️ and [**Nitro Modules**](https://nitro.margelo.com)
