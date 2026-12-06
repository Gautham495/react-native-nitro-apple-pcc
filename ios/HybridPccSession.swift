#if compiler(>=6.4) && canImport(FoundationModels)
  import Foundation
  import FoundationModels
  import NitroModules
  import os

  /// One Private Cloud Compute conversation, wrapping one `LanguageModelSession`.
  ///
  /// JavaScript calls arrive on the JS thread while requests run in Swift tasks,
  /// so the two pieces of mutable state (the native session and the tasks in
  /// flight) each sit behind an unfair lock. No lock is held while a callback or
  /// an Apple API runs.
  @available(iOS 27.0, macOS 27.0, visionOS 27.0, *)
  final class HybridPccSession: HybridPccSessionSpec {
    let id: String = UUID().uuidString

    /// `nil` once the session has been disposed.
    private let session: OSAllocatedUnfairLock<LanguageModelSession?>
    private let tasks = OSAllocatedUnfairLock<[UUID: Task<Void, Never>]>(initialState: [:])

    init(instructions: String?) {
      let model = PrivateCloudComputeLanguageModel()
      var sessionInstructions: Instructions? = nil
      if let instructions, !instructions.isEmpty {
        sessionInstructions = Instructions(instructions)
      }
      let languageModelSession = LanguageModelSession(
        model: model,
        tools: [],
        instructions: sessionInstructions
      )
      self.session = OSAllocatedUnfairLock(initialState: languageModelSession)
      super.init()
    }

    var isResponding: Bool {
      let currentSession = session.withLock { $0 }
      return currentSession?.isResponding ?? false
    }

    var usage: PccUsage {
      guard let currentSession = session.withLock({ $0 }) else {
        return PccUsage(
          inputTokens: 0,
          cachedInputTokens: 0,
          outputTokens: 0,
          reasoningTokens: 0,
          totalTokens: 0
        )
      }
      return PccUsage.from(currentSession.usage)
    }

    func respond(prompt: String, options: RespondOptions?) throws -> Promise<RespondResult> {
      let currentSession = try requireSession()
      let generationOptions = try options?.toGenerationOptions() ?? GenerationOptions()
      let contextOptions = options?.toContextOptions() ?? ContextOptions()

      return run {
        let response = try await currentSession.respond(
          to: Prompt(prompt),
          options: generationOptions,
          contextOptions: contextOptions,
          metadata: [:]
        )
        return RespondResult(text: response.content, usage: PccUsage.from(response.usage))
      }
    }

    func streamResponse(
      prompt: String,
      onDelta: @escaping (_ delta: String, _ isReplacement: Bool) -> Void,
      options: RespondOptions?
    ) throws -> Promise<RespondResult> {
      let currentSession = try requireSession()
      let generationOptions = try options?.toGenerationOptions() ?? GenerationOptions()
      let contextOptions = options?.toContextOptions() ?? ContextOptions()
      // Nitro callbacks may be called from any thread, but the generated type
      // is not marked `@Sendable`.
      nonisolated(unsafe) let sendDelta = onDelta

      return run {
        let stream = currentSession.streamResponse(
          to: Prompt(prompt),
          options: generationOptions,
          contextOptions: contextOptions,
          metadata: [:]
        )

        var text = ""
        var usage = PccUsage(
          inputTokens: 0,
          cachedInputTokens: 0,
          outputTokens: 0,
          reasoningTokens: 0,
          totalTokens: 0
        )
        // Each snapshot holds the whole text so far, so send only what is new.
        for try await snapshot in stream {
          try Task.checkCancellation()
          let content = snapshot.content
          if let delta = content.textAppended(to: text) {
            if !delta.isEmpty {
              sendDelta(delta, false)
            }
          } else {
            sendDelta(content, true)
          }
          text = content
          usage = PccUsage.from(snapshot.usage)
        }
        return RespondResult(text: text, usage: usage)
      }
    }

    func cancel() throws {
      cancelAllTasks()
    }

    /// Called by JavaScript's built-in `dispose()`.
    func dispose() {
      session.withLock { $0 = nil }
      cancelAllTasks()
    }

    private func requireSession() throws -> LanguageModelSession {
      guard let currentSession = session.withLock({ $0 }) else {
        throw PccError.disposed
      }
      return currentSession
    }

    private func cancelAllTasks() {
      let runningTasks = tasks.withLock { Array($0.values) }
      for task in runningTasks {
        task.cancel()
      }
    }

    /// Runs `operation` in a task that `cancel()` can reach, and settles the
    /// returned promise exactly once with its result or its mapped error.
    private func run(
      _ operation: @escaping @Sendable () async throws -> RespondResult
    ) -> Promise<RespondResult> {
      let promise = Promise<RespondResult>()
      let requestId = UUID()
      let tasks = self.tasks

      // The task is created while the lock is held, so its own cleanup below
      // cannot run before the task has been stored.
      tasks.withLockUnchecked { runningTasks in
        runningTasks[requestId] = Task {
          defer {
            tasks.withLock { $0[requestId] = nil }
          }
          do {
            let result = try await operation()
            promise.resolve(withResult: result)
          } catch {
            if Task.isCancelled {
              promise.reject(withError: PccError(.cancelled, "The request was cancelled."))
            } else {
              promise.reject(withError: PccError.from(error))
            }
          }
        }
      }
      return promise
    }
  }
#endif
