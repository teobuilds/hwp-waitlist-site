import Image from 'next/image';
import ChristmasCardLights from './ChristmasCardLights';

// App screenshot in a phone frame. During Christmas, a string of lights wraps around the outside of the
// phone's outline (measured from the image: the phone sits inside transparent padding, so nothing is covered).
export default function PhoneWithLights({
  src,
  alt,
  className,
  priority,
  seed = 0,
}: {
  src: string;
  alt: string;
  className: string; // width classes for the whole thing
  priority?: boolean;
  seed?: number;
}) {
  return (
    <div className={`relative ${className}`}>
      <Image src={src} alt={alt} width={972} height={1416} priority={priority} className="drop-shadow-xl w-full h-auto" />
      <div
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={{ left: '18.0%', top: '4.73%', right: '19.7%', bottom: '2.5%' }}
      >
        <ChristmasCardLights radiusFrac={0.152} seed={seed} />
      </div>
    </div>
  );
}
