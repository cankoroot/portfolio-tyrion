export type MascotAnimFrame =
  | 'walk-0'
  | 'walk-1'
  | 'walk-2'
  | 'walk-3'
  | 'walk-4'
  | 'walk-5'
  | 'idle-0'
  | 'idle-1'
  | 'idle-2'
  | 'idle-3'
  | 'blink'
  | 'talk-0'
  | 'talk-1'
  | 'talk-2'
  | 'talk-3'
  | 'happy-0'
  | 'happy-1'
  | 'dance-0'
  | 'dance-1'
  | 'dance-2'
  | 'dance-3'
  | 'lick-0'
  | 'lick-1'
  | 'lick-2'
  | 'lick-3';

type RGBA = readonly [number, number, number, number];

// 15+ tone hue-shifted CARBON // 01 RGBA palette
const PALETTE: Record<string, RGBA> = {
  '.': [0, 0, 0, 0], // transparent
  s: [7, 8, 10, 120], // soft ground contact shadow
  // Cool carbon metal ramp (BIT)
  K: [7, 8, 10, 255], // #07080a outline
  D: [20, 22, 28, 255], // #14161c dark casing
  M: [37, 42, 54, 255], // #252a36 mid metal
  L: [71, 79, 99, 255], // #474f63 bevel light
  H: [132, 142, 166, 255], // #848ea6 metallic rim highlight
  // Warm bone fur ramp (BYTE)
  c: [59, 57, 54, 255], // #3b3936 warm charcoal outline
  g: [155, 149, 140, 255], // #9b958c shaded fur
  b: [214, 209, 198, 255], // #d6d1c6 mid bone fur
  W: [240, 237, 230, 255], // #f0ede6 highlight bone
  P: [255, 255, 255, 255], // #ffffff pure glint
  // Signal orange energy / scarf ramp
  r: [122, 30, 0, 255], // #7a1e00 deep ember shadow
  o: [204, 56, 0, 255], // #cc3800 dark orange
  O: [255, 77, 0, 255], // #ff4d00 signal orange
  A: [255, 138, 61, 255], // #ff8a3d amber highlight
  Y: [255, 213, 153, 255], // #ffd599 hot core
  // Mini dust puffs
  d: [155, 149, 140, 145],
  e: [240, 237, 230, 110],
};

class PixelGrid32 {
  readonly width = 32;
  readonly height = 32;
  private readonly data = new Uint8ClampedArray(32 * 32 * 4);

  set(x: number, y: number, ch: string): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) {
      return;
    }
    const color = PALETTE[ch];
    if (!color) return;
    const offset = (iy * this.width + ix) * 4;
    this.data[offset] = color[0];
    this.data[offset + 1] = color[1];
    this.data[offset + 2] = color[2];
    this.data[offset + 3] = color[3];
  }

  rect(x: number, y: number, w: number, h: number, ch: string): void {
    for (let dy = 0; dy < h; dy += 1) {
      for (let dx = 0; dx < w; dx += 1) {
        this.set(x + dx, y + dy, ch);
      }
    }
  }

  hline(x: number, y: number, len: number, ch: string): void {
    for (let i = 0; i < len; i += 1) {
      this.set(x + i, y, ch);
    }
  }

  vline(x: number, y: number, len: number, ch: string): void {
    for (let i = 0; i < len; i += 1) {
      this.set(x, y + i, ch);
    }
  }

  stamp(x: number, y: number, rows: readonly string[]): void {
    for (let ry = 0; ry < rows.length; ry += 1) {
      const row = rows[ry]!;
      for (let rx = 0; rx < row.length; rx += 1) {
        const ch = row[rx]!;
        if (ch !== '.') {
          this.set(x + rx, y + ry, ch);
        }
      }
    }
  }

  toImageData(): ImageData {
    return new ImageData(new Uint8ClampedArray(this.data), this.width, this.height);
  }
}

function drawDust(g: PixelGrid32, x: number, y: number, large: boolean): void {
  if (large) {
    g.stamp(x, y, ['..e.', '.ded', 'dd.e']);
  } else {
    g.stamp(x, y, ['.e', 'dd']);
  }
}

function drawBit(frame: MascotAnimFrame): ImageData {
  const g = new PixelGrid32();

  const walkMatch = /^walk-(\d)$/.exec(frame);
  const idleMatch = /^idle-(\d)$/.exec(frame);
  const talkMatch = /^talk-(\d)$/.exec(frame);
  const happyMatch = /^happy-(\d)$/.exec(frame);
  const danceMatch = /^dance-(\d)$/.exec(frame);

  const walkIdx = walkMatch ? Number(walkMatch[1]) : -1;
  const idleIdx = idleMatch ? Number(idleMatch[1]) : -1;
  const talkIdx = talkMatch ? Number(talkMatch[1]) : -1;
  const happyIdx = happyMatch ? Number(happyMatch[1]) : -1;
  const danceIdx = danceMatch ? Number(danceMatch[1]) : -1;
  const isBlink = frame === 'blink';

  const walkBobs = [0, -1, -2, 0, -1, -2];
  const walkAntLag = [0, 0, 1, 0, 0, 1];
  const idleBobs = [0, 0, -1, 0];
  const idleAntLag = [0, 1, 1, 0];
  const danceBobs = [0, -2, 0, -1];
  const danceAntLag = [-1, 1, 1, 0];

  const dx = danceIdx === 0 ? -1 : danceIdx === 2 ? 1 : 0;

  const bob =
    danceIdx >= 0
      ? danceBobs[danceIdx]!
      : walkIdx >= 0
        ? walkBobs[walkIdx]!
        : idleIdx >= 0
          ? idleBobs[idleIdx]!
          : happyIdx === 1
            ? -2
            : talkIdx === 1 || talkIdx === 3
              ? -1
              : 0;

  const antLag =
    danceIdx >= 0
      ? danceAntLag[danceIdx]!
      : walkIdx >= 0
        ? walkAntLag[walkIdx]!
        : idleIdx >= 0
          ? idleAntLag[idleIdx]!
          : happyIdx === 1
            ? 1
            : 0;

  const airShrink = bob <= -2 ? 2 : bob === -1 ? 1 : 0;

  // 1. Soft Ground Contact Shadow
  g.hline(9 + dx + airShrink, 30, 14 - airShrink * 2, 's');
  if (airShrink === 0) {
    g.hline(11 + dx, 29, 10, 's');
  }

  // Dust puffs on walk contact / push-off frames
  if (walkIdx === 0) drawDust(g, 6, 27, true);
  if (walkIdx === 2) drawDust(g, 4, 26, false);
  if (walkIdx === 3) drawDust(g, 7, 27, true);
  if (walkIdx === 5) drawDust(g, 5, 26, false);

  // Tiny pixel music note / sparkle during dance
  if (danceIdx === 1) {
    g.stamp(2, 2, [
      '..OY',
      '..O.',
      '..O.',
      '.OO.',
      'AO..',
    ]);
  } else if (danceIdx === 3) {
    g.stamp(26, 2, [
      '.OY',
      '.O.',
      '.O.',
      'AO.',
    ]);
  }

  // 2. Back Arm (left rear)
  if (danceIdx === 0) {
    // Raised outward left wave
    g.stamp(6 + dx, 14 + bob, ['KL', 'KM', 'KD']);
    g.set(6 + dx, 13 + bob, 'O');
    g.set(8 + dx, 17 + bob, 'K');
    g.set(9 + dx, 17 + bob, 'M');
  } else if (danceIdx === 1) {
    // Both arms high & outward!
    g.stamp(6 + dx, 12 + bob, ['KO', 'KL', 'KM', 'KD']);
    g.set(6 + dx, 11 + bob, 'Y');
    g.set(8 + dx, 16 + bob, 'M');
    g.set(9 + dx, 17 + bob, 'K');
  } else if (danceIdx === 2) {
    // Lowered left arm out
    g.stamp(6 + dx, 19 + bob, ['KM', 'KD', 'KL']);
  } else if (danceIdx === 3) {
    // Mid-groove left arm
    g.stamp(6 + dx, 16 + bob, ['KL', 'KM', 'KD']);
    g.set(8 + dx, 18 + bob, 'M');
  } else {
    const backArmDy =
      happyIdx >= 0
        ? -4
        : walkIdx === 0
          ? -1
          : walkIdx === 1
            ? 0
            : walkIdx === 2
              ? 1
              : walkIdx === 3
                ? 1
                : walkIdx === 4
                  ? 0
                  : -1;
    g.stamp(8, 19 + bob + backArmDy, ['KM', 'KD', 'KL']);
  }

  // 3. Legs & Heavy Boots (6-phase walk cycle + dance cycle)
  const legY = 24;
  if (danceIdx === 0) {
    // Sway left: left boot stepped out & slightly lifted, right boot grounded
    g.stamp(10, legY - 1, ['KDK', 'KMK', 'KLK']);
    g.rect(9, 27, 4, 2, 'K');
    g.hline(9, 28, 4, 'W');
    g.rect(10, 27, 2, 1, 'L');
    g.stamp(17, legY, ['KDK', 'KMK', 'KLK', 'KMK']);
    g.rect(17, 28, 4, 2, 'K');
    g.hline(17, 29, 4, 'W');
    g.rect(18, 28, 2, 1, 'H');
  } else if (danceIdx === 1) {
    // Center hop: both boots lifted 1px
    g.stamp(12, legY - 1, ['KDK', 'KMK', 'KLK', 'KMK']);
    g.rect(11, 27, 4, 2, 'K');
    g.hline(11, 28, 4, 'W');
    g.rect(12, 27, 2, 1, 'L');
    g.stamp(17, legY - 1, ['KDK', 'KMK', 'KLK', 'KMK']);
    g.rect(17, 27, 4, 2, 'K');
    g.hline(17, 28, 4, 'W');
    g.rect(18, 27, 2, 1, 'H');
  } else if (danceIdx === 2) {
    // Sway right: left boot grounded, right boot stepped out & slightly lifted
    g.stamp(12, legY, ['KDK', 'KMK', 'KLK', 'KMK']);
    g.rect(11, 28, 4, 2, 'K');
    g.hline(11, 29, 4, 'W');
    g.rect(12, 28, 2, 1, 'L');
    g.stamp(18, legY - 1, ['KDK', 'KMK', 'KLK']);
    g.rect(18, 27, 4, 2, 'K');
    g.hline(18, 28, 4, 'W');
    g.rect(19, 27, 2, 1, 'H');
  } else if (danceIdx === 3) {
    // Center beat bounce: both boots planted
    g.stamp(12, legY, ['KDK', 'KMK', 'KLK', 'KMK']);
    g.rect(11, 28, 4, 2, 'K');
    g.hline(11, 29, 4, 'W');
    g.rect(12, 28, 2, 1, 'L');
    g.stamp(17, legY, ['KDK', 'KMK', 'KLK', 'KMK']);
    g.rect(17, 28, 4, 2, 'K');
    g.hline(17, 29, 4, 'W');
    g.rect(18, 28, 2, 1, 'H');
  } else if (walkIdx === 0) {
    // Wide stride A
    g.stamp(11, legY, ['KDK', 'KMK', 'KMK', 'KWK']);
    g.rect(10, 28, 4, 2, 'K');
    g.hline(10, 29, 4, 'W');
    g.rect(11, 28, 2, 1, 'L');
    g.stamp(18, legY, ['KDK', 'KMK', 'KMK', 'KMK']);
    g.rect(18, 28, 4, 2, 'K');
    g.hline(18, 29, 4, 'W');
    g.rect(19, 28, 2, 1, 'H');
  } else if (walkIdx === 1) {
    // Passing A
    g.stamp(12, legY, ['KDK', 'KMK', 'KMK', 'KMK']);
    g.rect(12, 28, 4, 2, 'K');
    g.hline(12, 29, 4, 'W');
    g.rect(13, 28, 2, 1, 'L');
    g.stamp(17, legY - 1, ['KDK', 'KMK', 'KMK']);
    g.rect(17, 26, 4, 2, 'K');
    g.hline(17, 27, 4, 'W');
    g.rect(18, 26, 2, 1, 'H');
  } else if (walkIdx === 2) {
    // Airborne push A
    g.stamp(10, legY - 1, ['KDK', 'KMK', 'KMK']);
    g.rect(9, 26, 4, 2, 'K');
    g.hline(9, 27, 4, 'W');
    g.stamp(19, legY - 2, ['KDK', 'KMK', 'KMK']);
    g.rect(19, 25, 4, 2, 'K');
    g.hline(19, 26, 4, 'W');
    g.rect(20, 25, 2, 1, 'H');
  } else if (walkIdx === 3) {
    // Wide stride B
    g.stamp(11, legY, ['KDK', 'KMK', 'KMK', 'KMK']);
    g.rect(11, 28, 4, 2, 'K');
    g.hline(11, 29, 4, 'W');
    g.rect(12, 28, 2, 1, 'H');
    g.stamp(18, legY, ['KDK', 'KMK', 'KMK', 'KWK']);
    g.rect(18, 28, 4, 2, 'K');
    g.hline(18, 29, 4, 'W');
    g.rect(19, 28, 2, 1, 'L');
  } else if (walkIdx === 4) {
    // Passing B
    g.stamp(13, legY - 1, ['KDK', 'KMK', 'KMK']);
    g.rect(13, 26, 4, 2, 'K');
    g.hline(13, 27, 4, 'W');
    g.stamp(16, legY, ['KDK', 'KMK', 'KMK', 'KMK']);
    g.rect(16, 28, 4, 2, 'K');
    g.hline(16, 29, 4, 'W');
    g.rect(17, 28, 2, 1, 'H');
  } else if (walkIdx === 5) {
    // Airborne push B
    g.stamp(12, legY - 2, ['KDK', 'KMK', 'KMK']);
    g.rect(12, 25, 4, 2, 'K');
    g.hline(12, 26, 4, 'W');
    g.stamp(19, legY - 1, ['KDK', 'KMK', 'KMK']);
    g.rect(19, 26, 4, 2, 'K');
    g.hline(19, 27, 4, 'W');
    g.rect(20, 26, 2, 1, 'H');
  } else {
    const footLift = happyIdx === 1 ? -2 : 0;
    // Left boot
    g.stamp(12, legY + footLift, ['KDK', 'KMK', 'KLK', 'KMK']);
    g.rect(11, 28 + footLift, 4, 2, 'K');
    g.hline(11, 29 + footLift, 4, 'W');
    g.rect(12, 28 + footLift, 2, 1, 'L');
    // Right boot
    g.stamp(17, legY + footLift, ['KDK', 'KMK', 'KLK', 'KMK']);
    g.rect(17, 28 + footLift, 4, 2, 'K');
    g.hline(17, 29 + footLift, 4, 'W');
    g.rect(18, 28 + footLift, 2, 1, 'H');
  }

  // 4. Mini Energy Backpack + Thruster Sparks
  const bpY = 18 + bob;
  g.stamp(6 + dx, bpY, [
    'KKK.',
    'KLDK',
    'KMDK',
    'KODK',
    'KMDK',
    'KKK.',
  ]);
  if (walkIdx === 1 || walkIdx === 4) {
    g.set(5, bpY + 4, 'O');
    g.set(4, bpY + 5, 'A');
  } else if (walkIdx === 2 || walkIdx === 5) {
    g.set(5, bpY + 4, 'Y');
    g.set(4, bpY + 4, 'O');
    g.set(3, bpY + 5, 'A');
    g.set(5, bpY + 5, 'O');
  }

  // 5. Shaded Torso + Pulsing Chest Core LED
  const torsoY = 18 + bob;
  g.stamp(10 + dx, torsoY, [
    '.KKKKKKKKKKK.',
    'KDDMMMMMMLLHK',
    'KDMMMLMMLMLHK',
    'KDDMMLLLLMMMK',
    'KDDDMMMMMMMDK',
    '.KKKKKKKKKKK.',
  ]);
  const coreHot =
    danceIdx >= 0 ||
    happyIdx >= 0 ||
    talkIdx === 1 ||
    talkIdx === 3 ||
    idleIdx === 2 ||
    walkIdx === 2 ||
    walkIdx === 5;
  g.rect(15 + dx, torsoY + 2, 3, 2, 'r');
  g.set(16 + dx, torsoY + 2, coreHot ? 'Y' : 'A');
  g.set(17 + dx, torsoY + 2, coreHot ? 'A' : 'O');
  g.set(16 + dx, torsoY + 3, 'O');
  g.set(15 + dx, torsoY + 3, 'o');
  g.set(17 + dx, torsoY + 3, coreHot ? 'O' : 'o');

  // Neck joint
  g.rect(13 + dx, 17 + bob, 6, 1, 'M');
  g.hline(14 + dx, 17 + bob, 4, 'L');
  g.set(12 + dx, 17 + bob, 'K');
  g.set(19 + dx, 17 + bob, 'K');

  // 6. Flexible Antenna (1px lag sway)
  const antX = 15 + dx - antLag;
  const antTipY = 2 + bob;
  g.vline(16 + dx, 4 + bob, 2, 'L');
  g.set(15 + dx + (antLag === 0 ? 1 : 0), 4 + bob, 'M');
  const tipGlow =
    danceIdx >= 0 || happyIdx >= 0 || talkIdx === 0 || talkIdx === 2 || idleIdx === 1;
  g.stamp(antX, antTipY, [
    tipGlow ? '.YA.' : '.OA.',
    tipGlow ? 'OAO.' : 'oO..',
  ]);
  g.set(antX + 1, antTipY + 1, tipGlow ? 'Y' : 'O');

  // 7. Rounded CRT Helmet Head
  const headY = 6 + bob;
  g.stamp(9 + dx, headY, [
    '..KKKKKKKKKKKK..',
    '.KLLHHHHHHHHHLK.',
    'KLMDDDDDDDDDDMLK',
    'KMDDKKKKKKKKDMLK',
    'KMDDKKKKKKKKDMHK',
    'KMDDKKKKKKKKDMHK',
    'KMDDKKKKKKKKDMHK',
    'KMDDKKKKKKKKDMLK',
    'KMDMMMMMMMMMMMLK',
    '.KDDDDDDDDDDDDK.',
    '..KKKKKKKKKKKK..',
  ]);

  // Left rear ear sensor & Right front ear sensor module
  g.stamp(7 + dx, headY + 3, ['KM', 'KL', 'KM', 'KD']);
  g.stamp(24 + dx, headY + 3, ['MK', 'LK', 'OK', 'MK']);
  g.set(25 + dx, headY + 4, coreHot ? 'Y' : 'A');

  // Recessed dark visor interior
  g.rect(12 + dx, headY + 3, 10, 5, 'D');
  g.hline(12 + dx, headY + 2, 10, 'K');
  g.vline(12 + dx, headY + 3, 5, 'K');
  g.vline(21 + dx, headY + 3, 5, 'D');

  // Subtle diagonal glass reflection on visor top-left
  g.set(13 + dx, headY + 3, 'L');
  g.set(14 + dx, headY + 3, 'H');
  g.set(13 + dx, headY + 4, 'M');

  // Subtle idle horizontal visor scanline glint
  if (idleIdx >= 0) {
    const scanX = 14 + dx + idleIdx * 2;
    g.hline(scanX, headY + 7, 2, 'M');
  }

  // Visor Expressions (shifted slightly right since BIT faces right)
  if (isBlink) {
    g.hline(14 + dx, headY + 5, 3, 'L');
    g.hline(19 + dx, headY + 5, 3, 'L');
    g.set(15 + dx, headY + 5, 'H');
    g.set(20 + dx, headY + 5, 'H');
  } else if (happyIdx >= 0 || danceIdx >= 0) {
    // ^ ^ happy pixel eyes + warm cheeks
    const bounce = happyIdx === 1 ? -1 : 0;
    g.set(15 + dx, headY + 4 + bounce, 'Y');
    g.set(14 + dx, headY + 5 + bounce, 'O');
    g.set(16 + dx, headY + 5 + bounce, 'A');
    g.set(20 + dx, headY + 4 + bounce, 'Y');
    g.set(19 + dx, headY + 5 + bounce, 'O');
    g.set(21 + dx, headY + 5 + bounce, 'A');
    g.set(13 + dx, headY + 6, 'o');
    g.set(21 + dx, headY + 6, 'o');
  } else if (talkIdx >= 0) {
    // Eyes higher + 3-bar animated equalizer mouth
    g.hline(14 + dx, headY + 3, 2, 'O');
    g.set(15 + dx, headY + 3, 'Y');
    g.hline(19 + dx, headY + 3, 2, 'O');
    g.set(20 + dx, headY + 3, 'Y');
    const bars =
      talkIdx === 0
        ? [1, 2, 1]
        : talkIdx === 1
          ? [2, 3, 1]
          : talkIdx === 2
            ? [1, 3, 2]
            : [2, 1, 2];
    const barXs = [15, 17, 19];
    for (let i = 0; i < 3; i += 1) {
      const h = bars[i]!;
      const bx = barXs[i]! + dx;
      for (let by = 0; by < h; by += 1) {
        g.set(bx, headY + 7 - by, by === h - 1 ? 'Y' : by === 1 ? 'A' : 'O');
      }
    }
    g.set(17 + dx, headY + 7, 'W');
  } else {
    // Crisp glowing 3x3 digital eyes
    g.rect(14 + dx, headY + 4, 3, 2, 'O');
    g.set(15 + dx, headY + 4, 'A');
    g.set(16 + dx, headY + 4, 'Y');
    g.set(14 + dx, headY + 5, 'o');
    g.rect(19 + dx, headY + 4, 3, 2, 'O');
    g.set(20 + dx, headY + 4, 'A');
    g.set(21 + dx, headY + 4, 'Y');
    g.set(19 + dx, headY + 5, 'o');
  }

  // 8. Front Arm (foreground right — waves on happy / talk-1 / talk-3, grooves on dance)
  const isWaving = happyIdx >= 0 || talkIdx === 1 || talkIdx === 3;
  if (danceIdx === 0) {
    g.stamp(22 + dx, 19 + bob, ['KLK', 'KMK', 'KDK']);
    g.set(23 + dx, 21 + bob, 'H');
  } else if (danceIdx === 1) {
    // Outward right high wave
    g.set(22 + dx, 18 + bob, 'M');
    g.stamp(23 + dx, 12 + bob, ['OK', 'HK', 'MK', 'DK']);
    g.set(24 + dx, 11 + bob, 'Y');
  } else if (danceIdx === 2) {
    // Outward right wave
    g.set(22 + dx, 18 + bob, 'M');
    g.stamp(23 + dx, 14 + bob, ['OK', 'HK', 'MK', 'DK']);
    g.set(24 + dx, 13 + bob, 'O');
  } else if (danceIdx === 3) {
    g.set(22 + dx, 18 + bob, 'M');
    g.stamp(23 + dx, 16 + bob, ['AK', 'HK', 'MK', 'DK']);
  } else if (isWaving) {
    const waveLift = happyIdx === 1 || talkIdx === 3 ? -1 : 0;
    g.stamp(22, 16 + bob + waveLift, [
      '.KH',
      'KLH',
      'KMK',
      'KDK',
    ]);
    g.set(23, 15 + bob + waveLift, 'O');
  } else {
    const frontArmDy =
      walkIdx === 0
        ? 1
        : walkIdx === 1
          ? 0
          : walkIdx === 2
            ? -1
            : walkIdx === 3
              ? -1
              : walkIdx === 4
                ? 0
                : 1;
    g.stamp(22, 19 + bob + frontArmDy, ['KLK', 'KMK', 'KDK']);
    g.set(23, 21 + bob + frontArmDy, 'H');
  }

  return g.toImageData();
}

function drawByte(frame: MascotAnimFrame): ImageData {
  const g = new PixelGrid32();

  const walkMatch = /^walk-(\d)$/.exec(frame);
  const idleMatch = /^idle-(\d)$/.exec(frame);
  const talkMatch = /^talk-(\d)$/.exec(frame);
  const happyMatch = /^happy-(\d)$/.exec(frame);
  const lickMatch = /^lick-(\d)$/.exec(frame);

  const walkIdx = walkMatch ? Number(walkMatch[1]) : -1;
  const idleIdx = idleMatch ? Number(idleMatch[1]) : -1;
  const talkIdx = talkMatch ? Number(talkMatch[1]) : -1;
  const happyIdx = happyMatch ? Number(happyMatch[1]) : -1;
  const lickIdx = lickMatch ? Number(lickMatch[1]) : -1;
  const isBlink = frame === 'blink';

  if (lickIdx >= 0) {
    // 1. Soft Ground Contact Shadow
    g.hline(9, 30, 14, 's');
    g.hline(11, 29, 10, 's');

    // 2. Soft Tail Swish (seated pose)
    const tailY = 16;
    if (lickIdx === 0 || lickIdx === 3) {
      g.stamp(21, tailY, [
        '....ccc..',
        '...cWbgc.',
        '...cWbgc.',
        '..cWWbgc.',
        '.cWbbgc..',
        'cWbgcc...',
        'cbgc.....',
        '.cc......',
      ]);
    } else if (lickIdx === 1) {
      g.stamp(21, tailY - 1, [
        '....ccbb.',
        '...cWWbgc',
        '...cWbgc.',
        '..cWbgc..',
        '.cWbgc...',
        'cWbgc....',
        'cbbgc....',
        '.ccc.....',
      ]);
    } else {
      g.stamp(21, tailY + 1, [
        '.....ccc.',
        '....cWbgc',
        '..ccWWbgc',
        '.cWWbbgc.',
        'cWbgccc..',
        'cbbgc....',
        '.ccc.....',
      ]);
    }

    // 3. Tucked Back Paws (seated under plump body)
    g.stamp(13, 25, ['cg', 'cb', 'cb', 'cc']);
    g.stamp(18, 25, ['cg', 'cb', 'cb', 'cc']);

    // 4. Seated Plump Shaded Cat Body (bodyY = 19)
    const bodyY = 19;
    g.stamp(10, bodyY, [
      '..ccccccccccc..',
      '.cPWWWWWWWWWbc.',
      'cPWWWWWWWWbbbgc',
      'cWWWWWbbbbbbggc',
      'cWWbbbbbbbbgggc',
      'cbgggggggggggcc',
      '.cccccccccccc..',
    ]);

    // 5. Planted Supporting Paws (front-far & back-near)
    g.stamp(11, 25, ['cWc', 'cWc', 'cbW', 'ccc']);
    g.stamp(19, 25, ['cWc', 'cWc', 'cbg', 'ccc']);

    // 6. Flowing Signal-Orange Scarf (gentle wave)
    const scarfY = 17;
    g.stamp(8, scarfY, [
      'rrOOOOOOOOrr',
      'rOAAYYYYAAOo',
      '.rrrooooorr.',
    ]);
    if (lickIdx === 0 || lickIdx === 2) {
      g.stamp(19, scarfY + 1, [
        'OOOAAo.',
        '.ooOOO.',
        '...rro.',
      ]);
    } else {
      g.stamp(19, scarfY, [
        '..rOAAo',
        'OOOOOO.',
        'rrooo..',
      ]);
    }

    // 7. Tilted Cat Head (grooming pose)
    const headY = lickIdx === 1 || lickIdx === 3 ? 9 : 8;
    const earTwitch = lickIdx === 2 ? -1 : 0;

    // Curved Left Ear
    g.stamp(7, headY - 3, [
      '.cc..',
      'cWWc.',
      'cWoc.',
      'cWAr.',
      'cWWb.',
    ]);

    // Curved Right Ear
    g.stamp(14, headY - 3 + earTwitch, [
      '..cc.',
      '.cWWc',
      '.coWc',
      '.rAbc',
      '.bWgc',
    ]);

    // Head Silhouette with cheek tufts
    g.stamp(5, headY + 1, [
      '..ccccccccccc..',
      '.cPWWWWWWWWWbc.',
      'cPWWWWWWWWWWWgc',
      'cWWWWWWWWWWWWgc',
      'cPWWWWWWWWWbbgc',
      '.cWWWWWWWWWbgc.',
      '.cWWbbbbbbbggc.',
      '..cgggggggggc..',
      '...ccccccccc...',
    ]);

    // Whiskers
    g.set(4, headY + 4, 'g');
    g.set(4, headY + 6, 'b');

    // Eyes: calm half-closed watching paw on lick-0, peaceful ^ ^ happy closed eyes on lick-1..3
    if (lickIdx === 0) {
      g.hline(7, headY + 5, 3, 'c');
      g.set(8, headY + 5, 'K');
      g.hline(12, headY + 5, 3, 'c');
      g.set(13, headY + 5, 'K');
    } else {
      g.set(8, headY + 4, 'K');
      g.set(7, headY + 5, 'c');
      g.set(9, headY + 5, 'c');
      g.set(13, headY + 4, 'K');
      g.set(12, headY + 5, 'c');
      g.set(14, headY + 5, 'c');
    }

    // Warm orange cheek blush
    g.set(6, headY + 6, 'A');
    g.set(7, headY + 6, 'O');
    g.set(14, headY + 6, 'O');
    g.set(15, headY + 6, 'A');

    // Tiny orange nose
    g.set(10, headY + 6, 'O');
    g.set(11, headY + 6, 'A');

    // Mouth / Tongue (cleanly reaching left toward the raised paw)
    if (lickIdx === 1) {
      g.set(8, headY + 7, 'A');
      g.set(9, headY + 7, 'O');
      g.set(10, headY + 7, 'r');
    } else if (lickIdx === 2) {
      g.set(7, headY + 6, 'A');
      g.set(8, headY + 6, 'O');
      g.set(9, headY + 7, 'O');
      g.set(10, headY + 7, 'r');
    } else {
      g.set(10, headY + 7, 'c');
      g.set(11, headY + 7, 'c');
    }

    // 8. Raised Front Paw (clearly protruding forward-left of the face/mouth)
    if (lickIdx === 0) {
      // Paw raised up near chin
      g.stamp(5, 17, [
        'ccc.',
        'cWWc',
        'cWWc',
        '.cbW',
        '..cc',
      ]);
      // Little forearm connecting back toward chest
      g.stamp(8, 20, ['WWc', 'bgc', 'ccc']);
    } else if (lickIdx === 1) {
      // Paw lifted in front of mouth while tongue touches it
      g.stamp(4, 15, [
        'ccc.',
        'cWWc',
        'cbWc',
        '.cWc',
        '..cc',
      ]);
      g.stamp(7, 19, ['WWc', 'bgc', 'ccc']);
      // Tongue clearly bridging mouth -> paw
      g.set(7, headY + 7, 'A');
      g.set(8, headY + 7, 'O');
    } else if (lickIdx === 2) {
      // Paw slightly higher with clean white gleam pixel + tongue lick
      g.stamp(4, 14, [
        'ccc.',
        'cPWc',
        'cbWc',
        '.cWc',
        '..cc',
      ]);
      g.stamp(7, 18, ['WWc', 'bgc', 'ccc']);
      g.set(3, 13, 'P');
      g.set(7, headY + 6, 'A');
      g.set(8, headY + 6, 'O');
    } else {
      // Paw rubbing cheek comfortably
      g.stamp(5, 16, [
        'ccc.',
        'cWWc',
        'cbWc',
        '.cWc',
        '..cc',
      ]);
      g.stamp(8, 19, ['WWc', 'bgc', 'ccc']);
    }

    return g.toImageData();
  }

  const walkBobs = [0, -1, -2, 0, -1, -2];
  const idleBobs = [0, 0, -1, 0];

  const bob =
    walkIdx >= 0
      ? walkBobs[walkIdx]!
      : idleIdx >= 0
        ? idleBobs[idleIdx]!
        : happyIdx === 1
          ? -2
          : talkIdx === 1 || talkIdx === 3
            ? -1
            : 0;

  const airShrink = bob <= -2 ? 2 : bob === -1 ? 1 : 0;

  // 1. Soft Ground Contact Shadow
  g.hline(8 + airShrink, 30, 16 - airShrink * 2, 's');
  if (airShrink === 0) {
    g.hline(10, 29, 12, 's');
  }

  // Mini dust puffs on walk contact / push-off frames (behind BYTE, on right)
  if (walkIdx === 0) drawDust(g, 24, 27, true);
  if (walkIdx === 2) drawDust(g, 26, 26, false);
  if (walkIdx === 3) drawDust(g, 23, 27, true);
  if (walkIdx === 5) drawDust(g, 25, 26, false);

  // 2. Fluffy S-Curved Tail (right side, multi-tone bone/shadow)
  const tailY = 14 + bob;
  if (happyIdx >= 0 || walkIdx === 2 || walkIdx === 5) {
    g.stamp(21, tailY - 2, [
      '.....cbb.',
      '....cWWbc',
      '....cWbgc',
      '...cWbgc.',
      '..cWbgc..',
      '.cWbgc...',
      'cWbgc....',
      'cbbgc....',
      '.ccc.....',
    ]);
  } else if (walkIdx === 0 || walkIdx === 3 || idleIdx === 1) {
    g.stamp(21, tailY, [
      '....ccbb.',
      '...cWWbgc',
      '...cWbgc.',
      '..cWbgc..',
      '.cWbgc...',
      'cWbgc....',
      'cbbgc....',
      '.ccc.....',
    ]);
  } else if (walkIdx === 1 || walkIdx === 4 || idleIdx === 2) {
    g.stamp(21, tailY + 1, [
      '.....ccc.',
      '....cWbgc',
      '..ccWWbgc',
      '.cWWbbgc.',
      'cWbgccc..',
      'cbbgc....',
      '.ccc.....',
    ]);
  } else {
    g.stamp(21, tailY, [
      '....ccc..',
      '...cWbgc.',
      '...cWbgc.',
      '..cWWbgc.',
      '.cWbbgc..',
      'cWbgcc...',
      'cbgc.....',
      '.cc......',
    ]);
  }

  // 3. Back-Far & Front-Far Paws (drawn behind body for depth)
  const pawY = 25;
  if (walkIdx === 0) {
    g.stamp(11, pawY - 1, ['cg', 'cb', 'cb', 'cc']); // front-far lifted back
    g.stamp(19, pawY, ['cg', 'cb', 'cb', 'cW', 'cc']); // back-far planted
  } else if (walkIdx === 1) {
    g.stamp(13, pawY, ['cg', 'cb', 'cb', 'cc']);
    g.stamp(18, pawY - 1, ['cg', 'cb', 'cb', 'cc']);
  } else if (walkIdx === 2) {
    g.stamp(12, pawY - 2, ['cg', 'cb', 'cc']);
    g.stamp(20, pawY - 1, ['cg', 'cb', 'cc']);
  } else if (walkIdx === 3) {
    g.stamp(9, pawY, ['cg', 'cb', 'cb', 'cW', 'cc']);
    g.stamp(21, pawY - 1, ['cg', 'cb', 'cc']);
  } else if (walkIdx === 4) {
    g.stamp(11, pawY - 1, ['cg', 'cb', 'cc']);
    g.stamp(19, pawY, ['cg', 'cb', 'cb', 'cc']);
  } else if (walkIdx === 5) {
    g.stamp(10, pawY - 2, ['cg', 'cb', 'cc']);
    g.stamp(22, pawY - 2, ['cg', 'cb', 'cc']);
  } else {
    const hop = happyIdx === 1 ? -2 : 0;
    g.stamp(12, pawY + hop, ['cg', 'cb', 'cb', 'cc']);
    g.stamp(18, pawY + hop, ['cg', 'cb', 'cb', 'cc']);
  }

  // 4. Plump Shaded Cat Body
  const bodyY = 18 + bob;
  g.stamp(10, bodyY, [
    '..ccccccccccc..',
    '.cPWWWWWWWWWbc.',
    'cPWWWWWWWWbbbgc',
    'cWWWWWbbbbbbggc',
    'cWWbbbbbbbbgggc',
    'cbgggggggggggcc',
    '.cccccccccccc..',
  ]);

  // 5. Front-Near & Back-Near Paws (bright bone foreground)
  if (walkIdx === 0) {
    // Wide trot A
    g.stamp(8, pawY, ['cWc', 'cWc', 'cbW', 'ccc']);
    g.stamp(21, pawY, ['cWc', 'cbg', 'cbW', 'ccc']);
  } else if (walkIdx === 1) {
    // Passing A
    g.stamp(10, pawY - 1, ['cWc', 'cbW', 'ccc']);
    g.stamp(19, pawY, ['cWc', 'cWc', 'cbg', 'ccc']);
  } else if (walkIdx === 2) {
    // Airborne A
    g.stamp(8, pawY - 2, ['cWc', 'cbW', 'ccc']);
    g.stamp(22, pawY - 2, ['cWc', 'cbg', 'ccc']);
  } else if (walkIdx === 3) {
    // Wide trot B
    g.stamp(10, pawY, ['cWc', 'cbW', 'cbg', 'ccc']);
    g.stamp(18, pawY, ['cWc', 'cWc', 'cbW', 'ccc']);
  } else if (walkIdx === 4) {
    // Passing B
    g.stamp(9, pawY, ['cWc', 'cWc', 'cbW', 'ccc']);
    g.stamp(21, pawY - 1, ['cWc', 'cbW', 'ccc']);
  } else if (walkIdx === 5) {
    // Airborne B
    g.stamp(7, pawY - 2, ['cWc', 'cbW', 'ccc']);
    g.stamp(20, pawY - 2, ['cWc', 'cbW', 'ccc']);
  } else {
    const hop = happyIdx === 1 ? -2 : 0;
    const pawWave = happyIdx === 0 ? -1 : 0;
    g.stamp(10, pawY + hop + pawWave, ['cWc', 'cWc', 'cbW', 'ccc']);
    g.stamp(19, pawY + hop, ['cWc', 'cWc', 'cbg', 'ccc']);
  }

  // 6. Iconic Flowing Signal-Orange Scarf (collar + fluttering long tail)
  const scarfY = 16 + bob;
  g.stamp(8, scarfY, [
    'rrOOOOOOOOrr',
    'rOAAYYYYAAOo',
    '.rrrooooorr.',
  ]);
  // Billowing trailing scarf tail to the right
  if (walkIdx === 0 || walkIdx === 3 || idleIdx === 0) {
    g.stamp(19, scarfY + 1, [
      'OOOAAo.',
      '.ooOOO.',
      '...rro.',
    ]);
  } else if (walkIdx === 1 || walkIdx === 4 || idleIdx === 1 || idleIdx === 3) {
    g.stamp(19, scarfY, [
      '..rOAAo',
      'OOOOOO.',
      'rrooo..',
    ]);
  } else if (walkIdx === 2 || walkIdx === 5 || happyIdx >= 0) {
    g.stamp(19, scarfY - 1, [
      '....rAY',
      '..rOAAo',
      'OOOOOo.',
      'rro....',
    ]);
  } else {
    g.stamp(19, scarfY + 1, [
      'OOAAo..',
      '.rOOOOo',
      '...rro.',
    ]);
  }

  // 7. Expressive Rounded Cat Head (facing left)
  const headY = 7 + bob;
  const earTwitch = idleIdx === 2 || talkIdx === 2 ? -1 : 0;

  // Curved Left Ear (foreground)
  g.stamp(7, headY - 3, [
    '.cc..',
    'cWWc.',
    'cWoc.',
    'cWAr.',
    'cWWb.',
  ]);

  // Curved Right Ear (slight twitch on idle-2 / talk-2)
  g.stamp(14, headY - 3 + earTwitch, [
    '..cc.',
    '.cWWc',
    '.coWc',
    '.rAbc',
    '.bWgc',
  ]);

  // Head Silhouette with cheek tufts
  g.stamp(5, headY + 1, [
    '..ccccccccccc..',
    '.cPWWWWWWWWWbc.',
    'cPWWWWWWWWWWWgc',
    'cWWWWWWWWWWWWgc',
    'cPWWWWWWWWWbbgc',
    '.cWWWWWWWWWbgc.',
    '.cWWbbbbbbbggc.',
    '..cgggggggggc..',
    '...ccccccccc...',
  ]);

  // Subtle left cheek whiskers
  g.set(4, headY + 4, 'g');
  g.set(4, headY + 6, 'b');

  // Big Expressive 3x3 Pixel Eyes (shifted slightly left)
  if (isBlink) {
    g.hline(7, headY + 5, 3, 'c');
    g.set(8, headY + 5, 'g');
    g.hline(12, headY + 5, 3, 'c');
    g.set(13, headY + 5, 'g');
  } else if (happyIdx >= 0) {
    // ^ ^ happy eyes + orange blush
    g.set(8, headY + 4, 'K');
    g.set(7, headY + 5, 'c');
    g.set(9, headY + 5, 'c');
    g.set(13, headY + 4, 'K');
    g.set(12, headY + 5, 'c');
    g.set(14, headY + 5, 'c');
    g.set(6, headY + 6, 'A');
    g.set(7, headY + 6, 'O');
    g.set(14, headY + 6, 'O');
    g.set(15, headY + 6, 'A');
  } else {
    // Soft brow
    g.hline(7, headY + 3, 2, 'g');
    g.hline(12, headY + 3, 2, 'g');
    // Left eye (3x3)
    g.rect(7, headY + 4, 3, 3, 'K');
    g.set(7, headY + 4, 'P');
    g.set(8, headY + 6, 'c');
    // Right eye (3x3)
    g.rect(12, headY + 4, 3, 3, 'K');
    g.set(12, headY + 4, 'P');
    g.set(13, headY + 6, 'c');
  }

  // Tiny orange nose
  g.set(10, headY + 6, 'O');
  g.set(11, headY + 6, 'A');

  // Mouth (animated open/close on talk-0..3)
  if (talkIdx === 0 || talkIdx === 2) {
    g.rect(10, headY + 7, 2, 1, 'r');
    g.set(10, headY + 7, 'O');
  } else if (talkIdx === 1 || talkIdx === 3) {
    g.rect(10, headY + 7, 2, 2, 'r');
    g.set(10, headY + 7, 'O');
    g.set(11, headY + 7, 'A');
  } else {
    g.set(10, headY + 7, 'c');
    g.set(11, headY + 7, 'c');
  }

  return g.toImageData();
}

const FRAME_CACHE = new Map<string, ImageData>();

export function getMascotFrameImageData(
  mascot: 'bit' | 'byte',
  frame: MascotAnimFrame
): ImageData | null {
  if (typeof ImageData === 'undefined') {
    return null;
  }
  const key = `${mascot}:${frame}`;
  const cached = FRAME_CACHE.get(key);
  if (cached) {
    return cached;
  }
  const rendered = mascot === 'bit' ? drawBit(frame) : drawByte(frame);
  FRAME_CACHE.set(key, rendered);
  return rendered;
}
