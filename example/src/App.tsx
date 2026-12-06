import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import {
  ApplePcc,
  getPccErrorCode,
  type PccAvailability,
  type PccErrorCode,
  type PccQuotaUsage,
  type PccSession,
  type PccUsage,
  type ReasoningLevel,
} from 'react-native-nitro-apple-pcc';

const INSTRUCTIONS =
  'You are a meeting-notes assistant. Summarise what was said, then list decisions and action items with owners.';

const SAMPLE_PROMPT = `Summarise this transcript:

Priya: The gearbox samples reach the plant on the 14th.
Arun: We need the test report before we commit to 500 units.
Priya: I will send the report by Friday. Pricing stays at the quoted rate if you confirm this month.
Arun: Fine. I will get approval from procurement by Wednesday.`;

const REASONING_LEVELS: ReasoningLevel[] = ['light', 'moderate', 'deep'];

type Failure = {
  code: PccErrorCode | undefined;
  message: string;
};

type Theme = {
  background: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  field: string;
  accent: string;
  onAccent: string;
  good: string;
  warn: string;
  bad: string;
  badSurface: string;
};

const LIGHT: Theme = {
  background: '#f2f2f7',
  card: '#ffffff',
  text: '#0b0b0f',
  muted: '#6e6e73',
  border: '#d9d9de',
  field: '#f5f5f7',
  accent: '#0a84ff',
  onAccent: '#ffffff',
  good: '#1f9d55',
  warn: '#b7791f',
  bad: '#c62828',
  badSurface: '#fdecea',
};

const DARK: Theme = {
  background: '#000000',
  card: '#1c1c1e',
  text: '#f5f5f7',
  muted: '#98989f',
  border: '#38383a',
  field: '#2c2c2e',
  accent: '#0a84ff',
  onAccent: '#ffffff',
  good: '#30d158',
  warn: '#ffd60a',
  bad: '#ff6961',
  badSurface: '#3a1d1d',
};

export default function App() {
  const isDark = useColorScheme() === 'dark';
  const theme = isDark ? DARK : LIGHT;
  const styles = useMemo(() => createStyles(theme), [theme]);

  const sessionRef = useRef<PccSession | null>(null);

  const [availability, setAvailability] = useState<PccAvailability | null>(
    null
  );
  const [contextSize, setContextSize] = useState<number | null>(null);
  const [quota, setQuota] = useState<PccQuotaUsage | null>(null);

  const [prompt, setPrompt] = useState(SAMPLE_PROMPT);
  const [reasoningLevel, setReasoningLevel] =
    useState<ReasoningLevel>('moderate');
  const [output, setOutput] = useState('');
  const [usage, setUsage] = useState<PccUsage | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const refreshStatus = useCallback(async () => {
    const nextAvailability = await ApplePcc.availability();
    setAvailability(nextAvailability);
    setQuota(await ApplePcc.quotaUsage());
    if (nextAvailability.status === 'available') {
      try {
        setContextSize(await ApplePcc.getContextSize());
      } catch {
        setContextSize(null);
      }
    }
  }, []);

  useEffect(() => {
    refreshStatus();
    return () => {
      // Release the native session when the screen goes away.
      sessionRef.current?.dispose();
      sessionRef.current = null;
    };
  }, [refreshStatus]);

  // One session per conversation: it keeps the transcript between prompts.
  const getSession = useCallback((): PccSession => {
    if (sessionRef.current === null) {
      sessionRef.current = ApplePcc.createSession({
        instructions: INSTRUCTIONS,
      });
    }
    return sessionRef.current;
  }, []);

  const run = useCallback(
    async (mode: 'respond' | 'stream') => {
      setIsBusy(true);
      setFailure(null);
      setOutput('');
      setUsage(null);
      try {
        const session = getSession();
        const options = { reasoningLevel };
        const result =
          mode === 'respond'
            ? await session.respond(prompt, options)
            : await session.streamResponse(
                prompt,
                (delta, isReplacement) => {
                  setOutput((previous) =>
                    isReplacement ? delta : previous + delta
                  );
                },
                options
              );
        setOutput(result.text);
        setUsage(result.usage);
      } catch (caught) {
        setFailure(describeFailure(caught));
      } finally {
        setIsBusy(false);
        refreshStatus();
      }
    },
    [getSession, prompt, reasoningLevel, refreshStatus]
  );

  const cancel = useCallback(() => {
    sessionRef.current?.cancel();
  }, []);

  const startNewConversation = useCallback(() => {
    sessionRef.current?.dispose();
    sessionRef.current = null;
    setOutput('');
    setUsage(null);
    setFailure(null);
  }, []);

  const showUpgrade = useCallback(async () => {
    await ApplePcc.showLimitIncreaseSuggestion();
    refreshStatus();
  }, [refreshStatus]);

  const statusBar = (
    <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
  );

  if (availability === null) {
    return (
      <View style={styles.centered}>
        {statusBar}
        <ActivityIndicator color={theme.muted} />
      </View>
    );
  }

  // Android, iOS 26 and earlier, and devices without Apple Intelligence.
  if (availability.status !== 'available') {
    return (
      <View style={styles.centered}>
        {statusBar}
        <Text style={styles.unavailableTitle}>
          {unavailableTitle(availability)}
        </Text>
        {availability.message !== undefined && (
          <Text style={styles.unavailableMessage}>{availability.message}</Text>
        )}
        <Text style={styles.unavailableCode}>{availability.status}</Text>
        <Pressable onPress={refreshStatus} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Check again</Text>
        </Pressable>
      </View>
    );
  }

  const hasResponse = output.length > 0 || usage !== null || failure !== null;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
    >
      {statusBar}

      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>Apple Intelligence</Text>
          <Text style={styles.title}>Private Cloud Compute</Text>
        </View>
        <View style={styles.pill}>
          <View style={[styles.dot, { backgroundColor: theme.good }]} />
          <Text style={styles.pillText}>Available</Text>
        </View>
      </View>

      {availability.message !== undefined && (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>{availability.message}</Text>
        </View>
      )}

      <View style={styles.stats}>
        <Stat
          styles={styles}
          label="Context"
          value={contextSize === null ? '–' : formatTokens(contextSize)}
          caption="tokens"
        />
        <Stat
          styles={styles}
          label="Quota"
          value={quotaValue(quota)}
          valueColor={quotaColor(quota, theme)}
          caption={quotaCaption(quota)}
        />
        <Stat
          styles={styles}
          label="Session"
          value={sessionRef.current === null ? 'New' : 'Open'}
          caption="keeps context"
        />
      </View>

      {quota?.canSuggestLimitIncrease === true && (
        <Pressable onPress={showUpgrade} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Raise daily limit</Text>
        </Pressable>
      )}

      <View style={styles.card}>
        <Text style={styles.label}>Prompt</Text>
        <TextInput
          style={styles.input}
          value={prompt}
          onChangeText={setPrompt}
          multiline
          editable={!isBusy}
          placeholder="Ask something"
          placeholderTextColor={theme.muted}
        />

        <Text style={styles.label}>Reasoning</Text>
        <View style={styles.segmented}>
          {REASONING_LEVELS.map((level) => {
            const isSelected = level === reasoningLevel;
            return (
              <Pressable
                key={level}
                onPress={() => setReasoningLevel(level)}
                disabled={isBusy}
                style={[styles.segment, isSelected && styles.segmentSelected]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    isSelected && styles.segmentTextSelected,
                  ]}
                >
                  {capitalise(level)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {isBusy ? (
          <Pressable onPress={cancel} style={styles.stopButton}>
            <ActivityIndicator color={theme.bad} />
            <Text style={styles.stopButtonText}>Stop</Text>
          </Pressable>
        ) : (
          <View style={styles.actions}>
            <Pressable
              onPress={() => run('stream')}
              style={[styles.primaryButton, styles.flex]}
            >
              <Text style={styles.primaryButtonText}>Stream</Text>
            </Pressable>
            <Pressable
              onPress={() => run('respond')}
              style={[styles.secondaryButton, styles.flex]}
            >
              <Text style={styles.secondaryButtonText}>Respond</Text>
            </Pressable>
          </View>
        )}
      </View>

      {hasResponse && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.label}>Response</Text>
            {!isBusy && (
              <Pressable onPress={startNewConversation} hitSlop={8}>
                <Text style={styles.link}>New conversation</Text>
              </Pressable>
            )}
          </View>

          {failure !== null && (
            <View style={styles.failure}>
              <Text style={styles.failureCode}>
                {failure.code === undefined ? 'error' : failure.code}
              </Text>
              <Text style={styles.failureMessage}>{failure.message}</Text>
            </View>
          )}

          {output.length > 0 && (
            <Text style={styles.output} selectable>
              {output}
            </Text>
          )}

          {usage !== null && (
            <View style={styles.usage}>
              <UsageChip styles={styles} label="In" value={usage.inputTokens} />
              <UsageChip
                styles={styles}
                label="Out"
                value={usage.outputTokens}
              />
              <UsageChip
                styles={styles}
                label="Reasoning"
                value={usage.reasoningTokens}
              />
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

type Styles = ReturnType<typeof createStyles>;

type StatProps = {
  styles: Styles;
  label: string;
  value: string;
  caption: string;
  valueColor?: string;
};

function Stat({ styles, label, value, caption, valueColor }: StatProps) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text
        style={[
          styles.statValue,
          valueColor !== undefined && { color: valueColor },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
      <Text style={styles.statCaption} numberOfLines={1}>
        {caption}
      </Text>
    </View>
  );
}

type UsageChipProps = {
  styles: Styles;
  label: string;
  value: number;
};

function UsageChip({ styles, label, value }: UsageChipProps) {
  return (
    <View style={styles.usageChip}>
      <Text style={styles.usageValue}>{value}</Text>
      <Text style={styles.usageLabel}>{label}</Text>
    </View>
  );
}

function describeFailure(caught: unknown): Failure {
  const code = getPccErrorCode(caught);
  const raw = caught instanceof Error ? caught.message : String(caught);
  // The native message starts with "[pcc/<code>] "; the code is shown separately.
  const message = raw.replace(/^.*\[pcc\/[a-z-]+\]\s*/, '');
  if (code === 'cancelled') {
    return { code, message: 'You stopped this request.' };
  }
  if (code === 'quota-limit-reached') {
    return {
      code,
      message:
        'The daily limit is used up. It resets later, or you can raise it.',
    };
  }
  return { code, message };
}

function unavailableTitle(availability: PccAvailability): string {
  switch (availability.status) {
    case 'unsupported-platform':
      return 'Not available on Android';
    case 'unsupported-os':
      return 'Requires iOS 27';
    case 'device-not-eligible':
      return 'This device is not supported';
    case 'system-not-ready':
      return 'Not ready yet';
    default:
      return 'Not available';
  }
}

function quotaValue(quota: PccQuotaUsage | null): string {
  if (quota === null) {
    return '–';
  }
  if (quota.isLimitReached) {
    return 'Reached';
  }
  return quota.isApproachingLimit ? 'Low' : 'OK';
}

function quotaColor(quota: PccQuotaUsage | null, theme: Theme): string {
  if (quota === null) {
    return theme.text;
  }
  if (quota.isLimitReached) {
    return theme.bad;
  }
  return quota.isApproachingLimit ? theme.warn : theme.good;
}

function quotaCaption(quota: PccQuotaUsage | null): string {
  if (quota === null || quota.resetDate === undefined) {
    return 'daily limit';
  }
  const time = new Date(quota.resetDate).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `resets ${time}`;
}

function formatTokens(tokens: number): string {
  return tokens >= 1024 ? `${Math.round(tokens / 1024)}K` : String(tokens);
}

function capitalise(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function createStyles(theme: Theme) {
  return StyleSheet.create({
    flex: {
      flex: 1,
    },
    screen: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      padding: 20,
      paddingTop:
        Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 20 : 12,
      paddingBottom: 40,
      gap: 14,
    },
    centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      gap: 10,
      backgroundColor: theme.background,
    },
    unavailableTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: theme.text,
      textAlign: 'center',
    },
    unavailableMessage: {
      fontSize: 15,
      lineHeight: 21,
      color: theme.muted,
      textAlign: 'center',
    },
    unavailableCode: {
      fontSize: 13,
      color: theme.muted,
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
      marginBottom: 8,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: 12,
    },
    headerText: {
      flex: 1,
    },
    eyebrow: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.muted,
    },
    title: {
      fontSize: 26,
      fontWeight: '800',
      letterSpacing: -0.4,
      color: theme.text,
    },
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderRadius: 999,
      backgroundColor: theme.card,
      marginBottom: 4,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    pillText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.text,
    },
    notice: {
      padding: 12,
      borderRadius: 12,
      backgroundColor: theme.card,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.warn,
    },
    noticeText: {
      fontSize: 13,
      lineHeight: 18,
      color: theme.text,
    },
    stats: {
      flexDirection: 'row',
      gap: 10,
    },
    stat: {
      flex: 1,
      padding: 12,
      borderRadius: 14,
      backgroundColor: theme.card,
      gap: 2,
    },
    statLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.muted,
    },
    statValue: {
      fontSize: 22,
      fontWeight: '700',
      color: theme.text,
    },
    statCaption: {
      fontSize: 12,
      color: theme.muted,
    },
    card: {
      padding: 16,
      borderRadius: 16,
      backgroundColor: theme.card,
      gap: 12,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.muted,
    },
    link: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.accent,
    },
    input: {
      minHeight: 150,
      padding: 12,
      borderRadius: 12,
      backgroundColor: theme.field,
      fontSize: 15,
      lineHeight: 21,
      color: theme.text,
      textAlignVertical: 'top',
    },
    segmented: {
      flexDirection: 'row',
      padding: 3,
      borderRadius: 10,
      backgroundColor: theme.field,
    },
    segment: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 8,
      borderRadius: 8,
    },
    segmentSelected: {
      backgroundColor: theme.card,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.border,
    },
    segmentText: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.muted,
    },
    segmentTextSelected: {
      fontWeight: '700',
      color: theme.text,
    },
    actions: {
      flexDirection: 'row',
      gap: 10,
    },
    primaryButton: {
      alignItems: 'center',
      paddingVertical: 14,
      borderRadius: 12,
      backgroundColor: theme.accent,
    },
    primaryButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.onAccent,
    },
    secondaryButton: {
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 18,
      borderRadius: 12,
      backgroundColor: theme.field,
    },
    secondaryButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.accent,
    },
    stopButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingVertical: 14,
      borderRadius: 12,
      backgroundColor: theme.badSurface,
    },
    stopButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.bad,
    },
    failure: {
      padding: 12,
      borderRadius: 12,
      backgroundColor: theme.badSurface,
      gap: 4,
    },
    failureCode: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.bad,
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    failureMessage: {
      fontSize: 14,
      lineHeight: 20,
      color: theme.text,
    },
    output: {
      fontSize: 16,
      lineHeight: 24,
      color: theme.text,
    },
    usage: {
      flexDirection: 'row',
      gap: 8,
      paddingTop: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.border,
    },
    usageChip: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 5,
      paddingVertical: 5,
      paddingHorizontal: 10,
      borderRadius: 999,
      backgroundColor: theme.field,
    },
    usageValue: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.text,
    },
    usageLabel: {
      fontSize: 12,
      color: theme.muted,
    },
  });
}
