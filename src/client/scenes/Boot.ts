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

    // 1. Pristine Glassy Ice Floor Tile (64x64) with 2.5D Bottom-Lip Shadow
    if (!this.textures.exists('ice_tile')) {
      gfx.clear();
      // Deep polished glacial lake base
      gfx.fillStyle(0x071a2e, 1);
      gfx.fillRoundedRect(1, 1, 62, 60, 4);

      // Subsurface gradient / light absorption
      gfx.fillStyle(0x0f2f4c, 0.55);
      gfx.fillRoundedRect(3, 3, 58, 28, 3);

      // Trapped subterranean micro-bubbles
      gfx.fillStyle(0x7dd3fc, 0.35);
      gfx.fillCircle(15, 22, 1.5);
      gfx.fillCircle(45, 18, 1);
      gfx.fillCircle(38, 44, 1.5);
      gfx.fillCircle(22, 42, 1);

      // Hairline crystal fracture under the glass
      gfx.lineStyle(1, 0x38bdf8, 0.2);
      gfx.lineBetween(12, 16, 26, 30);
      gfx.lineBetween(26, 30, 42, 34);

      // Razor-sharp specular top-left reflection
      gfx.fillStyle(0xffffff, 0.16);
      gfx.fillTriangle(2, 2, 50, 2, 2, 26);

      // Wet glass border & frosted rim bevel
      gfx.lineStyle(1.5, 0x38bdf8, 0.35);
      gfx.strokeRoundedRect(1, 1, 62, 58, 4);

      // Bright specular edge highlight
      gfx.lineStyle(1, 0xffffff, 0.35);
      gfx.lineBetween(3, 3, 58, 3);
      gfx.lineBetween(3, 3, 3, 56);

      // 2.5D bottom-lip shadow bevel (gives physical 3D block thickness)
      gfx.fillStyle(0x020712, 0.85);
      gfx.fillRect(2, 58, 60, 5);
      gfx.lineStyle(1, 0x01040a, 0.9);
      gfx.lineBetween(1, 63, 63, 63);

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

    // 2a. Northern Retaining Wall Segment (64x64)
    if (!this.textures.exists('wall_segment')) {
      gfx.clear();
      // Basalt stone core
      gfx.fillStyle(0x0a101d, 1);
      gfx.fillRect(0, 0, 64, 64);

      // Top snow crust
      gfx.fillStyle(0xf1f5f9, 0.95);
      gfx.fillRoundedRect(0, 0, 64, 9, 3);
      gfx.fillStyle(0x38bdf8, 0.35);
      gfx.fillRect(0, 7, 64, 3);

      // Upper stone blocks course
      gfx.fillStyle(0x131f33, 1);
      gfx.fillRect(1, 11, 30, 24);
      gfx.fillRect(33, 11, 30, 24);

      // Upper bevel highlights
      gfx.fillStyle(0x1e3250, 0.9);
      gfx.fillRect(1, 11, 30, 2);
      gfx.fillRect(33, 11, 30, 2);

      // Lower stone blocks course (offset)
      gfx.fillStyle(0x0e1828, 1);
      gfx.fillRect(1, 37, 14, 26);
      gfx.fillRect(17, 37, 30, 26);
      gfx.fillRect(49, 37, 14, 26);

      // Lower bevel highlights
      gfx.fillStyle(0x1a2c47, 0.9);
      gfx.fillRect(1, 37, 14, 2);
      gfx.fillRect(17, 37, 30, 2);
      gfx.fillRect(49, 37, 14, 2);

      // Frost mortar lines
      gfx.lineStyle(1.5, 0x38bdf8, 0.25);
      gfx.lineBetween(0, 36, 64, 36);
      gfx.lineBetween(32, 11, 32, 35);
      gfx.lineBetween(16, 37, 16, 63);
      gfx.lineBetween(48, 37, 48, 63);

      // Contact shadow where wall meets ice
      gfx.fillStyle(0x020610, 0.65);
      gfx.fillRect(0, 60, 64, 4);

      gfx.generateTexture('wall_segment', 64, 64);
    }

    // 2b. Recessed Gateway Tunnel Interior (80x80, Depth 2)
    if (!this.textures.exists('tunnel_interior')) {
      gfx.clear();
      // Dark mountain tunnel chamber
      gfx.fillStyle(0x030712, 1);
      gfx.fillRoundedRect(4, 4, 72, 74, 8);

      // Left perspective wall jamb
      gfx.fillStyle(0x0e1c2e, 1);
      gfx.beginPath();
      gfx.moveTo(4, 76);
      gfx.lineTo(20, 34);
      gfx.lineTo(20, 14);
      gfx.lineTo(4, 6);
      gfx.closePath();
      gfx.fillPath();

      // Right perspective wall jamb
      gfx.beginPath();
      gfx.moveTo(76, 76);
      gfx.lineTo(60, 34);
      gfx.lineTo(60, 14);
      gfx.lineTo(76, 6);
      gfx.closePath();
      gfx.fillPath();

      // Deep glowing portal aperture in distance
      gfx.fillStyle(0x0284c7, 0.85);
      gfx.fillRoundedRect(22, 16, 36, 56, 6);

      gfx.fillStyle(0x38bdf8, 0.92);
      gfx.fillRoundedRect(26, 20, 28, 48, 4);

      gfx.fillStyle(0xffffff, 0.98);
      gfx.fillRoundedRect(32, 24, 16, 42, 3);

      // Perspective floor ramp
      gfx.fillStyle(0x071a2e, 0.9);
      gfx.beginPath();
      gfx.moveTo(4, 76);
      gfx.lineTo(22, 68);
      gfx.lineTo(58, 68);
      gfx.lineTo(76, 76);
      gfx.closePath();
      gfx.fillPath();

      gfx.generateTexture('tunnel_interior', 80, 80);
    }

    // 2c. Gateway Arch Front Lintel (80x56, Depth 12 - Occludes player)
    if (!this.textures.exists('tunnel_lintel')) {
      gfx.clear();
      // Top snow crust matching wall
      gfx.fillStyle(0xf1f5f9, 0.95);
      gfx.fillRoundedRect(0, 0, 80, 9, 3);
      gfx.fillStyle(0x38bdf8, 0.35);
      gfx.fillRect(0, 7, 80, 3);

      // Left and right arch columns
      gfx.fillStyle(0x111c2e, 1);
      gfx.fillRect(0, 10, 14, 46);
      gfx.fillRect(66, 10, 14, 46);

      // Arch lintel beam across opening
      gfx.fillStyle(0x17253d, 1);
      gfx.fillRect(14, 10, 52, 22);

      // Arched curve rim
      gfx.lineStyle(2.5, 0x38bdf8, 0.7);
      gfx.beginPath();
      gfx.arc(40, 36, 26, Math.PI, 0, false);
      gfx.strokePath();

      // Glowing runic keystone at apex
      gfx.fillStyle(0x1e3a5f, 1);
      gfx.fillCircle(40, 20, 9);
      gfx.fillStyle(0x38bdf8, 1);
      gfx.fillCircle(40, 20, 5);
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(40, 20, 2);

      gfx.generateTexture('tunnel_lintel', 80, 56);
    }

    // 2d. 3D Glacial Monolith Front Cliff Face with Icicles (64x36)
    if (!this.textures.exists('cliff_face')) {
      gfx.clear();
      // Frost rim where ice floor ends
      gfx.fillStyle(0x38bdf8, 0.5);
      gfx.fillRect(0, 0, 64, 3);

      // Dark stratified rock cliff face
      gfx.fillStyle(0x040913, 1);
      gfx.fillRect(0, 3, 64, 25);

      // Strata layers of frozen rock and permafrost
      gfx.fillStyle(0x0a1626, 1);
      gfx.fillRect(0, 7, 64, 7);
      gfx.fillStyle(0x0284c7, 0.35);
      gfx.fillRect(0, 16, 64, 4);

      // Bottom fade into deep cavern abyss
      gfx.fillStyle(0x02050b, 0.9);
      gfx.fillRect(0, 24, 64, 10);

      // Hanging crystalline icicles
      const drawIcicle = (x: number, y: number, len: number, w: number) => {
        gfx.fillStyle(0x7dd3fc, 0.85);
        gfx.fillTriangle(x, y, x + w, y, x + w / 2, y + len);
        gfx.fillStyle(0xffffff, 0.95);
        gfx.fillTriangle(x + 1, y, x + w - 1, y, x + w / 2, y + len - 2);
      };

      drawIcicle(4, 2, 14, 5);
      drawIcicle(14, 2, 8, 4);
      drawIcicle(24, 2, 16, 6);
      drawIcicle(36, 2, 10, 4);
      drawIcicle(46, 2, 15, 5);
      drawIcicle(56, 2, 7, 4);

      gfx.generateTexture('cliff_face', 64, 36);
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

