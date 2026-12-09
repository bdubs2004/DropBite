import { Image } from 'expo-image';
import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, makeStyles } from '../theme';

/**
 * The brand animation that plays after a post goes up: a fork swoops across
 * the gradient and takes a bite out of the app icon, which lands on white with
 * the NiblGo wordmark under it.
 *
 * This plays the designed artwork rather than reproducing it in code: the
 * timing and easing are part of the design. The source is a 4.2 second 4:5
 * video; it ships as an animated WebP (about 800 KB, played once, holding on
 * the last frame), which every platform we target decodes natively, with no
 * video player needed. It's silent: the video's sound is left out, so posting
 * on a bus doesn't make noise. expo-image is used because plain RN Image does
 * not animate WebP reliably on Android.
 */

/** Length of the artwork, plus a beat on the logo. Keep in sync if it's re-exported. */
const ANIMATION_MS = 4500;

export function PostSuccessOverlay({
  visible,
  onDone,
}: {
  visible: boolean;
  onDone: () => void;
}) {
  const styles = useStyles();
  const [skippable, setSkippable] = useState(false);

  // Hold the latest callback without restarting the timer.
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (!visible) {
      setSkippable(false);
      return;
    }
    // Four seconds is a long time to hold someone up, so offer an out shortly
    // after it starts rather than trapping them for the whole run.
    const showSkip = setTimeout(() => setSkippable(true), 900);
    const finish = setTimeout(() => doneRef.current(), ANIMATION_MS);
    return () => {
      clearTimeout(showSkip);
      clearTimeout(finish);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal visible transparent={false} animationType="fade" statusBarTranslucent>
      <Pressable
        testID="post-success"
        style={styles.root}
        onPress={() => doneRef.current()}
        accessibilityLabel="Posted. Tap to continue."
      >
        <Image
          source={require('../../assets/post-success.webp')}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          // The artwork is the animation; no crossfade on mount.
          transition={0}
          autoplay
        />
        {skippable ? (
          <View style={styles.skipWrap} pointerEvents="none">
            <Text style={styles.skip}>Tap to continue</Text>
          </View>
        ) : null}
      </Pressable>
    </Modal>
  );
}

const useStyles = makeStyles((colors) => ({
  root: {
    flex: 1,
    backgroundColor: colors.amber,
    justifyContent: 'flex-end',
  },
  skipWrap: {
    alignItems: 'center',
    paddingBottom: 54,
  },
  // A small dark pill: the artwork starts orange and ends white, and the
  // hint has to read on both. Not a palette colour on purpose: it sits on the
  // artwork, which looks the same in light and dark mode.
  skip: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: '#FFFFFF',
    letterSpacing: 0.3,
    backgroundColor: 'rgba(40, 20, 5, 0.45)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    overflow: 'hidden',
  },
}));
