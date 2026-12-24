/** İşletme sahibinin tasarımındaki köşe süsü: yaprak ve kıvrımların üst yarısı. Alt yarısı köşegene göre aynadaki halidir. */
const HALF =
  "M345 335C400 390 540 420 620 340C690 270 740 165 850 165H1120" +
  "M850 165C905 170 925 225 905 260C885 305 825 305 810 265C800 235 825 220 845 230" +
  "M640 320C690 240 655 155 575 158C510 160 490 225 525 258C555 285 600 265 585 235" +
  "M345 335C315 280 330 170 395 172C440 175 455 225 430 245C410 258 385 245 395 232" +
  "M345 335C400 365 510 375 560 315M665 275C675 215 690 175 712 155";
const LEAF = "M175 175C245 170 305 235 335 335C235 305 170 245 175 175Z";

/** Sol üst köşe süsü, yaklaşık 116 × 116 alanda. */
export function corner(color: string) {
  return (
    <g fill="none" stroke={color} strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" transform="scale(0.115) translate(-120 -120)">
      <path d={HALF + LEAF} />
      <path d={HALF} transform="matrix(0 1 1 0 0 0)" />
    </g>
  );
}

/** Yandan görünen taş, 136 × 108. */
export const STONE = "M0 32L27 0H109L136 32L68 108ZM0 32H136M27 0L42 32L68 0L94 32L109 0M42 32L68 108L94 32";
