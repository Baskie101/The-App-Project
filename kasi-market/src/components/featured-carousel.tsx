import { useEffect, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ListingCard } from '@/components/listing-card';
import type { Listing } from '@/data/listings';

// Width of one featured card + the gap between cards. Used to compute how far
// to slide for each "step" of the auto-scroll.
const CARD_WIDTH = 230;
const GAP = 12;
const STEP = CARD_WIDTH + GAP;
const INTERVAL_MS = 2800; // how long each card rests before sliding to the next

/**
 * "Featured this week" as a carousel that gently slides from right to left on
 * its own, loops back to the start, and pauses whenever the user scrolls it by
 * hand so it never fights their finger.
 */
export function FeaturedCarousel({ listings }: { listings: Listing[] }) {
  const scrollRef = useRef<ScrollView>(null);
  const indexRef = useRef(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // Nothing to animate if there's only one (or no) card.
    if (paused || listings.length <= 1) return;

    const timer = setInterval(() => {
      let next = indexRef.current + 1;
      // When we've shown the last card, loop back to the very start.
      if (next >= listings.length) next = 0;
      indexRef.current = next;
      scrollRef.current?.scrollTo({ x: next * STEP, animated: true });
    }, INTERVAL_MS);

    return () => clearInterval(timer);
  }, [paused, listings.length]);

  // Keep our position in sync with wherever the user dragged to, so the
  // auto-slide resumes smoothly from there instead of jumping.
  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    indexRef.current = Math.round(x / STEP);
  };

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      onScrollBeginDrag={() => setPaused(true)}
      onScrollEndDrag={() => setPaused(false)}
      onMomentumScrollEnd={onScrollEnd}>
      {listings.map((l) => (
        <View key={l.id} style={styles.item}>
          <ListingCard listing={l} />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    gap: GAP,
  },
  item: {
    width: CARD_WIDTH,
  },
});
