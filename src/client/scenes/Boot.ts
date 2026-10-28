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

    // -------------------------------------------------------------
    // 1. Kinetic Skate Shards & Grooves
    // -------------------------------------------------------------

    // 1a. Ice Shard Particle (12x12) for Kinetic Skid Spray
    if (!this.textures.exists('ice_shard')) {
      gfx.clear();
      gfx.fillStyle(0xffffff, 0.95);
      gfx.fillTriangle(6, 1, 11, 6, 6, 11);
      gfx.fillTriangle(6, 1, 1, 6, 6, 11);
      gfx.fillStyle(0x38bdf8, 0.6);
      gfx.fillCircle(6, 6, 2);
      gfx.generateTexture('ice_shard', 12, 12);
    }

    // 1b. Carved Skate Groove (64x64)
    if (!this.textures.exists('skate_groove')) {
      gfx.clear();
      gfx.lineStyle(2, 0xffffff, 0.75);
      gfx.lineBetween(14, 32, 50, 32);
      gfx.lineStyle(4, 0x38bdf8, 0.3);
      gfx.lineBetween(14, 32, 50, 32);
      gfx.generateTexture('skate_groove', 64, 64);
    }

    // -------------------------------------------------------------
    // 2. Northern Mountain Retaining Wall & Portal Architecture
    // -------------------------------------------------------------

    // 2a. Consistent Northern Wall Segment (64x64)
    if (!this.textures.exists('wall_segment')) {
      gfx.clear();
      // Basalt stone core
      gfx.fillStyle(0x080f1a, 1);
      gfx.fillRect(0, 0, 64, 64);

      // Top snow crust (flat edge-to-edge for unbroken snowline)
      gfx.fillStyle(0xf1f5f9, 0.95);
      gfx.fillRect(0, 0, 64, 8);
      gfx.fillStyle(0x38bdf8, 0.35);
      gfx.fillRect(0, 6, 64, 2);

      // Upper stone blocks course
      gfx.fillStyle(0x131f33, 1);
      gfx.fillRect(0, 10, 31, 24);
      gfx.fillRect(33, 10, 31, 24);

      // Upper bevel highlights
      gfx.fillStyle(0x1e3250, 0.9);
      gfx.fillRect(0, 10, 31, 2);
      gfx.fillRect(33, 10, 31, 2);

      // Lower stone blocks course (staggered offset)
      gfx.fillStyle(0x0e1828, 1);
      gfx.fillRect(0, 36, 15, 24);
      gfx.fillRect(17, 36, 30, 24);
      gfx.fillRect(49, 36, 15, 24);

      // Lower bevel highlights
      gfx.fillStyle(0x1a2c47, 0.9);
      gfx.fillRect(0, 36, 15, 2);
      gfx.fillRect(17, 36, 30, 2);
      gfx.fillRect(49, 36, 15, 2);

      // Frost mortar lines
      gfx.lineStyle(1.5, 0x38bdf8, 0.25);
      gfx.lineBetween(0, 35, 64, 35);
      gfx.lineBetween(32, 10, 32, 35);
      gfx.lineBetween(16, 36, 16, 60);
      gfx.lineBetween(48, 36, 48, 60);

      // Contact shadow where wall meets ice
      gfx.fillStyle(0x020610, 0.7);
      gfx.fillRect(0, 60, 64, 4);

      gfx.generateTexture('wall_segment', 64, 64);
    }

    // 2b. Recessed Gateway Tunnel Interior (80x78, Depth 2 - Behind player)
    if (!this.textures.exists('tunnel_interior')) {
      gfx.clear();
      // Dark mountain tunnel chamber (enclosed strictly beneath lintel pediment)
      gfx.fillStyle(0x02050d, 1);
      gfx.beginPath();
      gfx.moveTo(4, 78);
      gfx.lineTo(4, 20);
      gfx.lineTo(20, 12);
      gfx.lineTo(40, 9);
      gfx.lineTo(60, 12);
      gfx.lineTo(76, 20);
      gfx.lineTo(76, 78);
      gfx.closePath();
      gfx.fillPath();

      // Left perspective wall jamb
      gfx.fillStyle(0x0b1726, 1);
      gfx.beginPath();
      gfx.moveTo(4, 78);
      gfx.lineTo(20, 42);
      gfx.lineTo(20, 22);
      gfx.lineTo(4, 18);
      gfx.closePath();
      gfx.fillPath();

      // Right perspective wall jamb
      gfx.beginPath();
      gfx.moveTo(76, 78);
      gfx.lineTo(60, 42);
      gfx.lineTo(60, 22);
      gfx.lineTo(76, 18);
      gfx.closePath();
      gfx.fillPath();

      // Deep glowing mystical portal aperture in distance
      gfx.fillStyle(0x0284c7, 0.85);
      gfx.fillRoundedRect(22, 22, 36, 50, 6);

      gfx.fillStyle(0x38bdf8, 0.95);
      gfx.fillRoundedRect(26, 26, 28, 42, 4);

      gfx.fillStyle(0xffffff, 0.98);
      gfx.fillRoundedRect(32, 30, 16, 34, 3);

      // Perspective stone threshold ramp
      gfx.fillStyle(0x071626, 0.95);
      gfx.beginPath();
      gfx.moveTo(4, 78);
      gfx.lineTo(22, 70);
      gfx.lineTo(58, 70);
      gfx.lineTo(76, 78);
      gfx.closePath();
      gfx.fillPath();

      gfx.generateTexture('tunnel_interior', 80, 78);
    }

    // 2c. Option B: Grand Mountain Stone Gatehouse Lintel with Crowning Snowdrift (80x78, Depth 12 - In FRONT of player)
    if (!this.textures.exists('tunnel_lintel')) {
      gfx.clear();

      // Basalt stone pediment core
      gfx.fillStyle(0x0a1220, 1);
      gfx.beginPath();
      gfx.moveTo(0, 78);
      gfx.lineTo(0, 14);
      gfx.lineTo(14, 14);
      gfx.lineTo(28, 5);
      gfx.lineTo(40, 2);
      gfx.lineTo(52, 5);
      gfx.lineTo(66, 14);
      gfx.lineTo(80, 14);
      gfx.lineTo(80, 78);
      gfx.closePath();
      gfx.fillPath();

      // Crowning Arched Snowdrift across the elevated gatehouse
      gfx.fillStyle(0xf1f5f9, 0.95);
      gfx.beginPath();
      gfx.moveTo(0, 14);
      gfx.lineTo(14, 14);
      gfx.lineTo(28, 5);
      gfx.lineTo(40, 2);
      gfx.lineTo(52, 5);
      gfx.lineTo(66, 14);
      gfx.lineTo(80, 14);
      gfx.lineTo(80, 21);
      gfx.lineTo(66, 21);
      gfx.lineTo(52, 12);
      gfx.lineTo(40, 9);
      gfx.lineTo(28, 12);
      gfx.lineTo(14, 21);
      gfx.lineTo(0, 21);
      gfx.closePath();
      gfx.fillPath();

      // Frost sub-crest line
      gfx.fillStyle(0x38bdf8, 0.35);
      gfx.beginPath();
      gfx.moveTo(0, 20);
      gfx.lineTo(14, 20);
      gfx.lineTo(28, 11);
      gfx.lineTo(40, 8);
      gfx.lineTo(52, 11);
      gfx.lineTo(66, 20);
      gfx.lineTo(80, 20);
      gfx.lineTo(80, 23);
      gfx.lineTo(66, 23);
      gfx.lineTo(52, 14);
      gfx.lineTo(40, 11);
      gfx.lineTo(28, 14);
      gfx.lineTo(14, 23);
      gfx.lineTo(0, 23);
      gfx.closePath();
      gfx.fillPath();

      // Left and right stone columns flanking the arch
      gfx.fillStyle(0x111c2e, 1);
      gfx.fillRect(0, 22, 14, 56);
      gfx.fillRect(66, 22, 14, 56);

      gfx.fillStyle(0x17263d, 1);
      gfx.fillRect(2, 24, 10, 24);
      gfx.fillRect(68, 24, 10, 24);
      gfx.fillRect(2, 50, 10, 24);
      gfx.fillRect(68, 50, 10, 24);

      // Arch lintel stone beam across top
      gfx.fillStyle(0x15243a, 1);
      gfx.fillRect(14, 22, 52, 26);

      // Arched voussoir stone curve
      gfx.lineStyle(3, 0x1e3352, 1);
      gfx.beginPath();
      gfx.arc(40, 48, 26, Math.PI, 0, false);
      gfx.strokePath();

      // Frost trim around arch opening
      gfx.lineStyle(1.5, 0x38bdf8, 0.7);
      gfx.beginPath();
      gfx.arc(40, 48, 27, Math.PI, 0, false);
      gfx.strokePath();

      // Carved radiating stone wedge lines (voussoirs)
      gfx.lineStyle(1.5, 0x090f1b, 0.8);
      gfx.lineBetween(22, 34, 16, 26);
      gfx.lineBetween(31, 26, 28, 20);
      gfx.lineBetween(49, 26, 52, 20);
      gfx.lineBetween(58, 34, 64, 26);

      // Majestic Runic Keystone at apex
      gfx.fillStyle(0x1e3b5e, 1);
      gfx.beginPath();
      gfx.moveTo(33, 20);
      gfx.lineTo(47, 20);
      gfx.lineTo(44, 37);
      gfx.lineTo(36, 37);
      gfx.closePath();
      gfx.fillPath();

      // Glowing rune inside keystone
      gfx.fillStyle(0x38bdf8, 1);
      gfx.fillCircle(40, 28, 4.5);
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(40, 28, 2);

      gfx.generateTexture('tunnel_lintel', 80, 78);
    }

    // -------------------------------------------------------------
    // 3. Exit Glyph Marker (64x64) for Threshold at (4, 0)
    // -------------------------------------------------------------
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

    // -------------------------------------------------------------
    // 4. Frost Skate Trail (64x64)
    // -------------------------------------------------------------
    if (!this.textures.exists('frost_trail')) {
      gfx.clear();
      gfx.fillStyle(0x38bdf8, 0.35);
      gfx.fillCircle(32, 32, 14);
      gfx.fillStyle(0xffffff, 0.4);
      gfx.fillCircle(32, 32, 8);
      gfx.generateTexture('frost_trail', 64, 64);
    }

    // -------------------------------------------------------------
    // 5. Arctic Hooded Wanderer (48x48)
    // -------------------------------------------------------------

    // 5a. Facing Down
    if (!this.textures.exists('wanderer_down')) {
      gfx.clear();
      // Ground contact drop shadow
      gfx.fillStyle(0x000000, 0.45);
      gfx.fillEllipse(24, 43, 24, 8);

      // Warm Crimson Coat
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(24, 29, 13);
      gfx.fillStyle(0xbe123c, 1);
      gfx.fillRect(14, 34, 20, 4);

      // Fluffy White Fur Collar Ruff (framing the hood base)
      gfx.fillStyle(0xf8fafc, 1);
      gfx.fillEllipse(24, 21, 19, 8);

      // Crimson Parka Hood
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(24, 15, 9.5);

      // Recessed Face Cavity
      gfx.fillStyle(0x0f172a, 1);
      gfx.fillEllipse(24, 16, 13, 8);

      // Explorer Goggles Frame
      gfx.fillStyle(0x1e293b, 1);
      gfx.fillRoundedRect(16, 14, 16, 5, 2);

      // Glowing Cyan Visor Lenses
      gfx.fillStyle(0x38bdf8, 1);
      gfx.fillRect(18, 15, 5, 3);
      gfx.fillRect(25, 15, 5, 3);

      // Specular Glint Dots
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(19, 16, 1);
      gfx.fillCircle(26, 16, 1);

      // Golden Chest Lantern
      gfx.fillStyle(0xf59e0b, 0.4);
      gfx.fillCircle(24, 31, 8);
      gfx.fillStyle(0xfbbf24, 1);
      gfx.fillCircle(24, 31, 4);
      gfx.fillStyle(0xffffff, 0.95);
      gfx.fillCircle(24, 30, 1.5);

      gfx.generateTexture('wanderer_down', 48, 48);
    }

    // 5b. Facing Up
    if (!this.textures.exists('wanderer_up')) {
      gfx.clear();
      // Drop shadow
      gfx.fillStyle(0x000000, 0.45);
      gfx.fillEllipse(24, 43, 24, 8);

      // Warm Crimson Coat
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(24, 29, 13);

      // Explorer Leather Backpack
      gfx.fillStyle(0x78350f, 1);
      gfx.fillRoundedRect(14, 21, 20, 16, 4);

      // Blanket Roll atop pack
      gfx.fillStyle(0xe2e8f0, 1);
      gfx.fillRoundedRect(15, 17, 18, 5, 2);

      // White Fur Collar (visible at neck)
      gfx.fillStyle(0xf8fafc, 1);
      gfx.fillEllipse(24, 18, 18, 6);

      // Crimson Parka Hood (back view)
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(24, 14, 9.5);
      gfx.fillStyle(0xbe123c, 1);
      gfx.lineStyle(1.5, 0xbe123c, 1);
      gfx.lineBetween(24, 5, 24, 17);

      // Golden Lantern strapped to explorer's right belt hip
      gfx.fillStyle(0xf59e0b, 0.35);
      gfx.fillCircle(33, 29, 6);
      gfx.fillStyle(0xfbbf24, 1);
      gfx.fillCircle(33, 29, 3.5);
      gfx.fillStyle(0xffffff, 0.9);
      gfx.fillCircle(33, 28, 1.2);

      gfx.generateTexture('wanderer_up', 48, 48);
    }

    // 5c. Facing Right
    if (!this.textures.exists('wanderer_right')) {
      gfx.clear();
      // Drop shadow
      gfx.fillStyle(0x000000, 0.45);
      gfx.fillEllipse(24, 43, 24, 8);

      // Backpack on back (left side in profile)
      gfx.fillStyle(0x78350f, 1);
      gfx.fillRoundedRect(11, 22, 10, 14, 3);
      gfx.fillStyle(0xe2e8f0, 1);
      gfx.fillRoundedRect(12, 18, 8, 4, 2);

      // Crimson Coat Profile
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(23, 28, 13);

      // Fluttering Warm Scarf (trailing left)
      gfx.fillStyle(0xf97316, 1);
      gfx.fillRoundedRect(10, 20, 11, 4, 2);

      // White Fur Collar Ruff
      gfx.fillStyle(0xf8fafc, 1);
      gfx.fillCircle(22, 18, 9);

      // Crimson Parka Hood Profile
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(22, 15, 9.5);

      // Face Opening Cavity (facing right)
      gfx.fillStyle(0x0f172a, 1);
      gfx.fillEllipse(26, 16, 8, 7);

      // Cyan Visor peering right
      gfx.fillStyle(0x38bdf8, 1);
      gfx.fillRoundedRect(25, 14, 6, 4, 1);
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(29, 15, 1);

      // Lantern held forward in right hand
      gfx.fillStyle(0xf59e0b, 0.4);
      gfx.fillCircle(33, 30, 7);
      gfx.fillStyle(0xfbbf24, 1);
      gfx.fillCircle(33, 30, 4);
      gfx.fillStyle(0xffffff, 0.95);
      gfx.fillCircle(33, 29, 1.5);

      gfx.generateTexture('wanderer_right', 48, 48);
    }

    // 5d. Facing Left
    if (!this.textures.exists('wanderer_left')) {
      gfx.clear();
      // Drop shadow
      gfx.fillStyle(0x000000, 0.45);
      gfx.fillEllipse(24, 43, 24, 8);

      // Backpack on back (right side in profile)
      gfx.fillStyle(0x78350f, 1);
      gfx.fillRoundedRect(27, 22, 10, 14, 3);
      gfx.fillStyle(0xe2e8f0, 1);
      gfx.fillRoundedRect(28, 18, 8, 4, 2);

      // Crimson Coat Profile
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(25, 28, 13);

      // Fluttering Warm Scarf (trailing right)
      gfx.fillStyle(0xf97316, 1);
      gfx.fillRoundedRect(27, 20, 11, 4, 2);

      // White Fur Collar Ruff
      gfx.fillStyle(0xf8fafc, 1);
      gfx.fillCircle(26, 18, 9);

      // Crimson Parka Hood Profile
      gfx.fillStyle(0xe11d48, 1);
      gfx.fillCircle(26, 15, 9.5);

      // Face Opening Cavity (facing left)
      gfx.fillStyle(0x0f172a, 1);
      gfx.fillEllipse(22, 16, 8, 7);

      // Cyan Visor peering left
      gfx.fillStyle(0x38bdf8, 1);
      gfx.fillRoundedRect(17, 14, 6, 4, 1);
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(19, 15, 1);

      // Lantern held forward in left hand
      gfx.fillStyle(0xf59e0b, 0.4);
      gfx.fillCircle(15, 30, 7);
      gfx.fillStyle(0xfbbf24, 1);
      gfx.fillCircle(15, 30, 4);
      gfx.fillStyle(0xffffff, 0.95);
      gfx.fillCircle(15, 29, 1.5);

      gfx.generateTexture('wanderer_left', 48, 48);
    }

    // -------------------------------------------------------------
    // 6. Ambient Snowflake (8x8)
    // -------------------------------------------------------------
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
