'use client';
import { useState } from 'react';
import Image from 'next/image';
export function Player({ id, title }: { id: string; title: string }) {
  const [play, set] = useState(false);
  return play ? (
    <iframe
      className="poster"
      src={'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1'}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
    />
  ) : (
    <button
      className="poster"
      aria-label={'Play interview with ' + title}
      onClick={() => set(true)}
    >
      <Image
        unoptimized
        width={480}
        height={360}
        src={'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'}
        alt=""
      />
      <span>▶ Play interview</span>
    </button>
  );
}
