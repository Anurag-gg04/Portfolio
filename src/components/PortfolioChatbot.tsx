import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  RotateCcw,
  Square,
  X,
} from 'lucide-react';
import { gsap } from '../animations/gsapEngine';
import {
  getAdaptiveFollowUps,
  getQuickNavActions,
  INITIAL_SUGGESTED_PROMPTS,
  parseChatInlineSegments,
  parseSseLine,
  type ChatMessage,
} from '../utils/chatLogic';

interface PortfolioChatbotProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
}

function FormattedMessageBody({ text }: { text: string }) {
  const blocks = useMemo(() => {
    const rawLines = text.split('\n');
    const grouped: Array<
      | { kind: 'paragraph'; lines: string[] }
      | { kind: 'list'; items: string[] }
    > = [];

    for (const rawLine of rawLines) {
      const trimmed = rawLine.trim();
      if (!trimmed) continue;

      const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (bulletMatch) {
        const last = grouped[grouped.length - 1];
        if (last && last.kind === 'list') {
          last.items.push(bulletMatch[1]);
        } else {
          grouped.push({ kind: 'list', items: [bulletMatch[1]] });
        }
      } else {
        const last = grouped[grouped.length - 1];
        if (last && last.kind === 'paragraph') {
          last.lines.push(trimmed);
        } else {
          grouped.push({ kind: 'paragraph', lines: [trimmed] });
        }
      }
    }
    return grouped;
  }, [text]);

  const renderInline = (line: string) =>
    parseChatInlineSegments(line).map((seg, idx) => {
      if (seg.type === 'bold') {
        return (
          <strong key={idx} className="font-semibold text-[var(--text-primary)]">
            {seg.value}
          </strong>
        );
      }
      if (seg.type === 'code') {
        return (
          <code
            key={idx}
            className="font-mono-tech text-[11px] px-1.5 py-0.5 bg-[var(--bg-surface-alt)] text-[var(--accent-highlight)]"
          >
            {seg.value}
          </code>
        );
      }
      if (seg.type === 'link' && seg.href) {
        const isMail = seg.href.startsWith('mailto:');
        return (
          <a
            key={idx}
            href={seg.href}
            target={isMail ? undefined : '_blank'}
            rel={isMail ? undefined : 'noopener noreferrer'}
            className="underline decoration-[var(--accent-primary)] underline-offset-2 font-medium text-[var(--accent-highlight)] hover:opacity-80"
          >
            {seg.value}
          </a>
        );
      }
      return <span key={idx}>{seg.value}</span>;
    });

  return (
    <div className="space-y-2">
      {blocks.map((block, bIdx) =>
        block.kind === 'list' ? (
          <ul key={bIdx} className="space-y-1 pl-3.5 list-disc marker:text-[var(--accent-primary)]">
            {block.items.map((item, iIdx) => (
              <li key={iIdx} className="leading-relaxed">
                {renderInline(item)}
              </li>
            ))}
          </ul>
        ) : (
          <p key={bIdx} className="leading-relaxed">
            {block.lines.map((line, lIdx) => (
              <span key={lIdx}>
                {lIdx > 0 && ' '}
                {renderInline(line)}
              </span>
            ))}
          </p>
        ),
      )}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="inline-flex items-end gap-1 h-4 py-0.5" aria-label="Assistant is typing">
      <span
        className="chat-typing-bar w-1 h-3 bg-[var(--accent-primary)]"
        style={{ animationDelay: '0ms' }}
      />
      <span
        className="chat-typing-bar w-1 h-3 bg-[var(--accent-primary)]"
        style={{ animationDelay: '160ms' }}
      />
      <span
        className="chat-typing-bar w-1 h-3 bg-[var(--accent-primary)]"
        style={{ animationDelay: '320ms' }}
      />
    </div>
  );
}

export function PortfolioChatbot({ open, onClose, onNavigate }: PortfolioChatbotProps) {
  const [rendered, setRendered] = useState(open);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (open) {
      setRendered(true);
      return;
    }

    if (!rendered) return;
    if (reduced || !panelRef.current) {
      setRendered(false);
      return;
    }

    const tween = gsap.to(panelRef.current, {
      y: 12,
      opacity: 0,
      scale: 0.97,
      transformOrigin: 'bottom right',
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => {
        if (isMountedRef.current) setRendered(false);
      },
    });
    return () => {
      tween.kill();
    };
  }, [open, rendered]);

  useEffect(() => {
    if (!rendered || !open) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const panel = panelRef.current;

    let ctx: gsap.Context | null = null;
    if (!reduced && panel) {
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.fromTo(
          panel,
          {
            y: 16,
            opacity: 0,
            scale: 0.96,
            transformOrigin: 'bottom right',
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.34,
            clearProps: 'transform',
          },
        ).from(
          '[data-chat-header]',
          {
            y: -4,
            opacity: 0,
            duration: 0.24,
            clearProps: 'transform,opacity',
          },
          '-=0.22',
        );

        const staggerTargets = panel.querySelectorAll('[data-chat-stagger]');
        if (staggerTargets.length > 0) {
          tl.from(
            staggerTargets,
            {
              y: 10,
              opacity: 0,
              duration: 0.28,
              stagger: 0.035,
              clearProps: 'transform,opacity',
            },
            '-=0.2',
          );
        }

        tl.from(
          '[data-chat-composer]',
          {
            y: 6,
            opacity: 0,
            duration: 0.24,
            clearProps: 'transform,opacity',
          },
          '-=0.22',
        );
      }, panel);
    }

    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => {
      ctx?.revert();
      window.clearTimeout(timer);
    };
  }, [rendered, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isStreaming, errorMsg, open]);

  const resizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
  };

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const handleReset = () => {
    handleStop();
    setMessages([]);
    setErrorMsg(null);
    setLastFailedPrompt(null);
    setInput('');
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.focus();
    }
  };

  const handleCopyMessage = async (id: string, text: string) => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      // Fallback below
    }

    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    }
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const modelMsgId = `model-${Date.now() + 1}`;
    const nextHistory = [...messages, userMsg];

    setMessages([...nextHistory, { id: modelMsgId, role: 'model', text: '' }]);
    setInput('');
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let serverError = `Request failed (${response.status}).`;
        try {
          const payload = (await response.json()) as { error?: string };
          if (payload?.error) serverError = payload.error;
        } catch {
          // Keep default error
        }
        setMessages(nextHistory);
        setErrorMsg(serverError);
        setLastFailedPrompt(trimmed);
        setIsStreaming(false);
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        setMessages(nextHistory);
        setErrorMsg('Streaming response is unavailable.');
        setLastFailedPrompt(trimmed);
        setIsStreaming(false);
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const evt = parseSseLine(line);
          if (!evt) continue;
          if (evt.error) {
            setErrorMsg(evt.error);
            setLastFailedPrompt(trimmed);
          } else if (evt.text) {
            accumulated += evt.text;
            setMessages((prev) =>
              prev.map((m) => (m.id === modelMsgId ? { ...m, text: accumulated } : m)),
            );
          }
        }
      }

      if (!accumulated.trim()) {
        setMessages(nextHistory);
        if (!errorMsg) {
          setErrorMsg('No response received. Please try again.');
          setLastFailedPrompt(trimmed);
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setMessages(nextHistory);
        setErrorMsg(
          err instanceof Error ? err.message : 'Network error while reaching the assistant.',
        );
        setLastFailedPrompt(trimmed);
      } else {
        setMessages((prev) => prev.filter((m) => m.id !== modelMsgId || m.text.trim().length > 0));
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleRetry = () => {
    if (!lastFailedPrompt || isStreaming) return;
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === 'user' && last.text === lastFailedPrompt) {
        return prev.slice(0, -1);
      }
      return prev;
    });
    const promptToRetry = lastFailedPrompt;
    setErrorMsg(null);
    setLastFailedPrompt(null);
    window.setTimeout(() => {
      void sendMessage(promptToRetry);
    }, 0);
  };

  const followUps = useMemo(() => getAdaptiveFollowUps(messages), [messages]);

  if (!rendered) return null;

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-40">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="false"
        aria-label="Portfolio Guide AI assistant"
        className="w-[calc(100vw-1.5rem)] sm:w-[420px] h-[min(560px,82dvh)] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-md text-[var(--text-primary)] shadow-[0_0_40px_-10px_rgba(0,255,127,0.28)] flex flex-col overflow-hidden"
      >
        {/* Obsidian-Emerald Studio Header */}
        <div
          data-chat-header
          className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3 bg-[var(--bg-void)]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-ink)] font-mono-tech text-[11px] font-bold flex items-center justify-center shrink-0"
            >
              AT
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold tracking-wide text-[var(--text-primary)] truncate">
                Portfolio Guide
              </h2>
              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--accent-primary)]/85 truncate">
                AI Guide · Anurag Tomar&apos;s Work
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Clear conversation"
                title="Clear conversation"
                className="w-8 h-8 rounded-lg border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close portfolio assistant"
              title="Close (Esc)"
              className="w-8 h-8 rounded-lg border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message Feed */}
        <div
          aria-live="polite"
          className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3.5"
        >
          {messages.length === 0 ? (
            <div className="flex flex-col gap-4">
              <div
                data-chat-stagger
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-void)] p-3.5"
              >
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  I&apos;m Anurag Tomar&apos;s AI portfolio guide. Ask about his Java backend builds,
                  security tooling, technical stack, or how to reach him.
                </p>
              </div>

              <div>
                <p
                  data-chat-stagger
                  className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-2"
                >
                  Suggested starting questions
                </p>
                <div
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                  role="group"
                  aria-label="Suggested questions"
                >
                  {INITIAL_SUGGESTED_PROMPTS.map((item) => (
                    <button
                      key={item.label}
                      data-chat-stagger
                      type="button"
                      onClick={() => sendMessage(item.prompt)}
                      className="text-left px-3 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-void)] hover:border-[var(--accent-primary)] transition-colors flex items-center justify-between gap-2 group"
                    >
                      <span className="text-xs font-medium text-[var(--text-primary)]">
                        {item.label}
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] shrink-0"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isLastModel = msg.role === 'model' && idx === messages.length - 1;
              const isWaitingFirstToken = msg.role === 'model' && !msg.text && isStreaming;
              const isFinishedModel =
                msg.role === 'model' && msg.text.trim().length > 0 && !(isLastModel && isStreaming);
              const navActions = isFinishedModel ? getQuickNavActions(msg.text) : [];

              return (
                <div
                  key={msg.id}
                  data-chat-role={msg.role === 'user' ? 'user' : 'assistant'}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    {msg.role === 'user' ? 'Visitor' : 'Portfolio Guide'}
                  </span>
                  <div
                    className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs ${
                      msg.role === 'user'
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-ink)] font-medium leading-relaxed whitespace-pre-wrap'
                        : 'bg-[var(--bg-void)] border border-[var(--border-hairline)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      msg.text
                    ) : isWaitingFirstToken ? (
                      <TypingIndicator />
                    ) : (
                      <FormattedMessageBody text={msg.text} />
                    )}
                  </div>

                  {isFinishedModel && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 max-w-[90%]">
                      <button
                        type="button"
                        onClick={() => handleCopyMessage(msg.id, msg.text)}
                        aria-label="Copy assistant response"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] font-mono-tech text-[10px] uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-[var(--accent-primary)]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      {navActions.map((action) =>
                        action.sectionId ? (
                          <button
                            key={action.label}
                            type="button"
                            onClick={() => {
                              onNavigate(action.sectionId!);
                              if (window.innerWidth < 640) {
                                onClose();
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] font-mono-tech text-[10px] uppercase text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
                          >
                            <span>{action.label}</span>
                            <ArrowUpRight className="w-3 h-3 text-[var(--accent-primary)]" />
                          </button>
                        ) : action.href ? (
                          <a
                            key={action.label}
                            href={action.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] font-mono-tech text-[10px] uppercase text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
                          >
                            <span>{action.label}</span>
                            <ArrowUpRight className="w-3 h-3 text-[var(--accent-primary)]" />
                          </a>
                        ) : null,
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--accent-secondary)] bg-[var(--bg-void)] p-3 text-xs text-[var(--accent-secondary)] flex items-center justify-between gap-3"
            >
              <span className="leading-relaxed">{errorMsg}</span>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={handleRetry}
                  aria-label="Retry last message"
                  className="px-2.5 py-1 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-ink)] font-mono-tech font-semibold text-[11px] uppercase shrink-0 hover:bg-[var(--accent-highlight)] transition-colors"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Context-Aware Follow-up Bar */}
        {messages.length > 0 && !isStreaming && (
          <div
            className="px-3.5 py-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center gap-1.5 overflow-x-auto"
            role="group"
            aria-label="Suggested follow-up questions"
          >
            {followUps.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => sendMessage(item.prompt)}
                className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] hover:border-[var(--accent-primary)] font-mono-tech text-[10px] uppercase text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          data-chat-composer
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-3 border-t border-[var(--border-hairline)] bg-[var(--bg-void)] flex items-end gap-2"
        >
          <label htmlFor="portfolio-chat-input" className="sr-only">
            Ask a question about Anurag Tomar
          </label>
          <textarea
            ref={inputRef}
            id="portfolio-chat-input"
            rows={1}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              resizeTextarea(e.target);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(input);
              }
            }}
            placeholder="Ask about CineBook, Java, security..."
            maxLength={1500}
            className="flex-1 resize-none px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] max-h-[108px] focus:border-[var(--accent-primary)]"
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={handleStop}
              aria-label="Stop response"
              title="Stop generation"
              className="w-9 h-9 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors shrink-0"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              title="Send message (Enter)"
              className="w-9 h-9 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-ink)] disabled:opacity-40 flex items-center justify-center hover:bg-[var(--accent-highlight)] transition-colors shrink-0"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
