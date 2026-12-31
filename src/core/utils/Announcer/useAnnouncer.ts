import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseAnnouncerProps {
  /**
   * Aria-live mode for the announcement
   * @default 'polite'
   */
  ariaLiveMode?: 'polite' | 'assertive';
  /**
   * Delay between the messages. A placeholder will be set as the content for the
   * duration to make screen readers read subsequent identical messages
   * @default 200
   */
  delay?: number;
}

/*
 * Placeholder in between messages. This special character makes voiceover read
 * subsequent identical messages without announcing the character itself
 */
const PLACEHOLDER = '\u00A0';

/**
 * Announces messages to screen readers one at a time.
 */
export const useAnnouncer = ({
  ariaLiveMode = 'polite',
  delay = 200,
}: UseAnnouncerProps = {}) => {
  const [announcement, setAnnouncement] = useState('');
  const queue = useRef<string[]>([]);
  const timer = useRef<number | undefined>(undefined);
  const delayRef = useRef(delay);

  useEffect(() => {
    delayRef.current = delay;
  });

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const cueNextMessage = useCallback(() => {
    const text = queue.current.shift();
    if (text === undefined) {
      timer.current = undefined;
      return;
    }
    setAnnouncement(PLACEHOLDER);
    timer.current = window.setTimeout(() => {
      setAnnouncement(text);
      // Give screen readers time to pick up placeholder message before the next one
      timer.current = window.setTimeout(cueNextMessage, delayRef.current);
    }, delayRef.current);
  }, []);

  const announce = useCallback(
    (text: string) => {
      if (!text) return;
      queue.current.push(text);
      if (timer.current === undefined) cueNextMessage();
    },
    [cueNextMessage],
  );

  return {
    announce,
    announcerProps: {
      'aria-live': ariaLiveMode,
      children: announcement,
    },
  };
};
