import { Scene } from 'phaser';

export class Boot extends Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    // Boot scene can load minimal assets if needed
  }

  create(): void {
    const gfx = this.make.graphics({ x: 0, y: 0 });

    // 1. Pristine Glassy Ice Floor Tile (64x64)
    if (!this.textures.exists('ice_tile')) {
      gfx.clear();
      // Deep polished glacial lake base
      gfx.fillStyle(0x071a2e, 1);
      gfx.fillRoundedRect(1, 1, 62, 62, 4);

      // Subsurface gradient / light absorption
      gfx.fillStyle(0x0f2f4c, 0.55);
      gfx.fillRoundedRect(3, 3, 58, 30, 3);

      // Trapped subterranean micro-bubbles
      gfx.fillStyle(0x7dd3fc, 0.35);
      gfx.fillCircle(15, 22, 1.5);
      gfx.fillCircle(45, 18, 1);
      gfx.fillCircle(38, 46, 1.5);
      gfx.fillCircle(22, 44, 1);

      // Hairline crystal fracture under the glass
      gfx.lineStyle(1, 0x38bdf8, 0.2);
      gfx.lineBetween(12, 16, 26, 30);
      gfx.lineBetween(26, 30, 42, 34);

      // Razor-sharp specular top-left reflection
      gfx.fillStyle(0xffffff, 0.16);
      gfx.fillTriangle(2, 2, 50, 2, 2, 26);

      // Wet glass border & frosted rim bevel
      gfx.lineStyle(1.5, 0x38bdf8, 0.35);
      gfx.strokeRoundedRect(1, 1, 62, 62, 4);

      // Bright specular edge highlight
      gfx.lineStyle(1, 0xffffff, 0.35);
      gfx.lineBetween(3, 3, 58, 3);
      gfx.lineBetween(3, 3, 3, 58);

      gfx.generateTexture('ice_tile', 64, 64);
    }

    // 1b. Ice Shard Particle (12x12) for Kinetic Skid Spray
    if (!this.textures.exists('ice_shard')) {
      gfx.clear();
      gfx.fillStyle(0xffffff, 0.95);
      gfx.fillTriangle(6, 1, 11, 6, 6, 11);
      gfx.fillTriangle(6, 1, 1, 6, 6, 11);
      gfx.fillStyle(0x38bdf8, 0.6);
      gfx.fillCircle(6, 6, 2);
      gfx.generateTexture('ice_shard', 12, 12);
    }

    // 1c. Carved Skate Groove (64x64)
    if (!this.textures.exists('skate_groove')) {
      gfx.clear();
      gfx.lineStyle(2, 0xffffff, 0.75);
      gfx.lineBetween(14, 32, 50, 32);
      gfx.lineStyle(4, 0x38bdf8, 0.3);
      gfx.lineBetween(14, 32, 50, 32);
      gfx.generateTexture('skate_groove', 64, 64);
    }

    // 1d. Dynamic Specular Sheen Band (160x256)
    if (!this.textures.exists('sheen_band')) {
      gfx.clear();
      for (let i = 0; i < 40; i++) {
        const alpha = Math.sin((i / 40) * Math.PI) * 0.22;
        gfx.fillStyle(0xffffff, alpha);
        gfx.fillRect(i * 4, 0, 4, 256);
      }
      gfx.generateTexture('sheen_band', 160, 256);
    }

    // 2. Doorway Arch (64x64) - Ancient Glacial Monolith
    if (!this.textures.exists('doorway_arch')) {
      gfx.clear();
      // Stone frame pillars
      gfx.fillStyle(0x0f172a, 1);
      gfx.fillRoundedRect(4, 2, 56, 60, 6);

      // Portal void
      gfx.fillStyle(0x0284c7, 0.7);
      gfx.fillRoundedRect(12, 10, 40, 52, 6);

      // Radiant northern aura
      gfx.fillStyle(0x38bdf8, 0.85);
      gfx.fillRoundedRect(16, 14, 32, 48, 4);

      // Blinding white threshold core
      gfx.fillStyle(0xffffff, 0.95);
      gfx.fillRoundedRect(22, 18, 20, 44, 3);

      // Frame runic glow
      gfx.lineStyle(2, 0x7dd3fc, 0.9);
      gfx.strokeRoundedRect(4, 2, 56, 60, 6);

      // Keystone rune at apex
      gfx.fillStyle(0x38bdf8, 1);
      gfx.fillCircle(32, 6, 3);

      gfx.generateTexture('doorway_arch', 64, 64);
    }

    // 3. Exit Glyph Marker (64x64) for Tile (4, 0)
    if (!this.textures.exists('exit_glyph')) {
      gfx.clear();
      gfx.lineStyle(2, 0x38bdf8, 0.7);
      gfx.strokeCircle(32, 32, 20);

      // Upward guiding chevron
      gfx.lineStyle(3, 0xffffff, 0.9);
      gfx.beginPath();
      gfx.moveTo(22, 36);
      gfx.lineTo(32, 24);
      gfx.lineTo(42, 36);
      gfx.strokePath();

      gfx.generateTexture('exit_glyph', 64, 64);
    }

    // 4. Frost Skate Trail (64x64)
    if (!this.textures.exists('frost_trail')) {
      gfx.clear();
      gfx.fillStyle(0x38bdf8, 0.35);
      gfx.fillCircle(32, 32, 14);
      gfx.fillStyle(0xffffff, 0.4);
      gfx.fillCircle(32, 32, 8);
      gfx.generateTexture('frost_trail', 64, 64);
    }

    // 5. High-Contrast Wanderer: Facing Down (48x48)
    if (!this.textures.exists('wanderer_down')) {
      gfx.clear();
      // Drop shadow
      gfx.fillStyle(0x000000, 0.45);
      gfx.fillEllipse(24, 43, 26, 8);

      // Warm Crimson Coat
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(24, 28, 14);

      // White Fur Hood Ruff
      gfx.fillStyle(0xf8fafc, 1);
      gfx.fillCircle(24, 18, 11);

      // Face Hood Shadow
      gfx.fillStyle(0x0f172a, 1);
      gfx.fillCircle(24, 19, 7);

      // Radiant Cyan Goggles / Visor
      gfx.fillStyle(0x38bdf8, 1);
      gfx.fillCircle(21, 19, 2);
      gfx.fillCircle(27, 19, 2);

      // Golden Chest Lantern
      gfx.fillStyle(0xf59e0b, 0.4);
      gfx.fillCircle(24, 30, 8);
      gfx.fillStyle(0xfbbf24, 1);
      gfx.fillCircle(24, 30, 4);
      gfx.fillStyle(0xffffff, 0.9);
      gfx.fillCircle(24, 29, 1.5);

      gfx.generateTexture('wanderer_down', 48, 48);
    }

    // 6. High-Contrast Wanderer: Facing Up (48x48)
    if (!this.textures.exists('wanderer_up')) {
      gfx.clear();
      // Drop shadow
      gfx.fillStyle(0x000000, 0.45);
      gfx.fillEllipse(24, 43, 26, 8);

      // Warm Crimson Coat
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(24, 28, 14);

      // Explorer Leather Backpack
      gfx.fillStyle(0x78350f, 1);
      gfx.fillRoundedRect(14, 21, 20, 16, 4);

      // Blanket Roll atop pack
      gfx.fillStyle(0xe2e8f0, 1);
      gfx.fillRoundedRect(15, 17, 18, 5, 2);

      // White Fur Hood (back view)
      gfx.fillStyle(0xf8fafc, 1);
      gfx.fillCircle(24, 16, 9);
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(24, 16, 6);

      // Lantern attached to side
      gfx.fillStyle(0xfbbf24, 0.85);
      gfx.fillCircle(33, 28, 3.5);

      gfx.generateTexture('wanderer_up', 48, 48);
    }

    // 7. High-Contrast Wanderer: Facing Right (48x48)
    if (!this.textures.exists('wanderer_right')) {
      gfx.clear();
      // Drop shadow
      gfx.fillStyle(0x000000, 0.45);
      gfx.fillEllipse(24, 43, 26, 8);

      // Backpack on back (left side in profile)
      gfx.fillStyle(0x78350f, 1);
      gfx.fillRoundedRect(11, 22, 10, 14, 3);

      // Crimson Coat Profile
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(23, 28, 13);

      // Fluttering Warm Scarf (trailing left)
      gfx.fillStyle(0xf97316, 1);
      gfx.fillRoundedRect(10, 20, 11, 4, 2);

      // White Fur Hood
      gfx.fillStyle(0xf8fafc, 1);
      gfx.fillCircle(24, 18, 10);
      gfx.fillStyle(0x0f172a, 1);
      gfx.fillCircle(26, 18, 6);

      // Cyan Visor peering right
      gfx.fillStyle(0x38bdf8, 1);
      gfx.fillCircle(28, 18, 2.5);

      // Lantern held forward
      gfx.fillStyle(0xf59e0b, 0.4);
      gfx.fillCircle(32, 30, 7);
      gfx.fillStyle(0xfbbf24, 1);
      gfx.fillCircle(32, 30, 3.5);

      gfx.generateTexture('wanderer_right', 48, 48);
    }

    // 8. High-Contrast Wanderer: Facing Left (48x48)
    if (!this.textures.exists('wanderer_left')) {
      gfx.clear();
      // Drop shadow
      gfx.fillStyle(0x000000, 0.45);
      gfx.fillEllipse(24, 43, 26, 8);

      // Backpack on back (right side in profile)
      gfx.fillStyle(0x78350f, 1);
      gfx.fillRoundedRect(27, 22, 10, 14, 3);

      // Crimson Coat Profile
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(25, 28, 13);

      // Fluttering Warm Scarf (trailing right)
      gfx.fillStyle(0xf97316, 1);
      gfx.fillRoundedRect(27, 20, 11, 4, 2);

      // White Fur Hood
      gfx.fillStyle(0xf8fafc, 1);
      gfx.fillCircle(24, 18, 10);
      gfx.fillStyle(0x0f172a, 1);
      gfx.fillCircle(22, 18, 6);

      // Cyan Visor peering left
      gfx.fillStyle(0x38bdf8, 1);
      gfx.fillCircle(20, 18, 2.5);

      // Lantern held forward
      gfx.fillStyle(0xf59e0b, 0.4);
      gfx.fillCircle(16, 30, 7);
      gfx.fillStyle(0xfbbf24, 1);
      gfx.fillCircle(16, 30, 3.5);

      gfx.generateTexture('wanderer_left', 48, 48);
    }

    // 9. Ambient Snowflake (8x8)
    if (!this.textures.exists('snowflake')) {
      gfx.clear();
      gfx.fillStyle(0xffffff, 0.85);
      gfx.fillCircle(4, 4, 3);
      gfx.generateTexture('snowflake', 8, 8);
    }

    gfx.destroy();

    this.scene.start('Preloader');
  }
}

