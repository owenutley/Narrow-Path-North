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
    // 1. Contiguous Glacial Ice Surface: 4 Procedural Tile Variants (64x64)
    // -------------------------------------------------------------
    const drawBaseIce = (): void => {
      // Deep glacial lake crystal base
      gfx.fillStyle(0x081b30, 1);
      gfx.fillRect(0, 0, 64, 64);

      // Subsurface gradient / light absorption
      gfx.fillStyle(0x0e2b49, 0.45);
      gfx.fillRect(0, 0, 64, 30);

      // Soft crystalline edge seam (faint frost etch, not a heavy button border)
      gfx.lineStyle(1, 0x38bdf8, 0.14);
      gfx.strokeRect(0, 0, 64, 64);

      // Bottom 2.5D subtle shadow lip
      gfx.fillStyle(0x020712, 0.55);
      gfx.fillRect(0, 60, 64, 4);
    };

    // Variant 0: Pristine Smooth Deep Crystal
    if (!this.textures.exists('ice_tile_0')) {
      gfx.clear();
      drawBaseIce();

      // Subtle, wide angular light sheen
      gfx.fillStyle(0xffffff, 0.05);
      gfx.fillTriangle(0, 0, 48, 0, 0, 24);

      gfx.generateTexture('ice_tile_0', 64, 64);
    }

    // Variant 1: Internal Hairline Fracture A (SW to NE)
    if (!this.textures.exists('ice_tile_1')) {
      gfx.clear();
      drawBaseIce();

      // Deep internal hairline stress crack
      gfx.lineStyle(1, 0x7dd3fc, 0.22);
      gfx.lineBetween(8, 54, 26, 38);
      gfx.lineBetween(26, 38, 44, 30);
      gfx.lineBetween(44, 30, 56, 14);

      // Tiny branch crack
      gfx.lineStyle(1, 0x38bdf8, 0.12);
      gfx.lineBetween(26, 38, 32, 48);

      gfx.generateTexture('ice_tile_1', 64, 64);
    }

    // Variant 2: Internal Hairline Fracture B (NW to SE)
    if (!this.textures.exists('ice_tile_2')) {
      gfx.clear();
      drawBaseIce();

      // Delicate branching stress fracture
      gfx.lineStyle(1, 0x7dd3fc, 0.22);
      gfx.lineBetween(16, 8, 30, 22);
      gfx.lineBetween(30, 22, 52, 28);

      gfx.lineStyle(1, 0x38bdf8, 0.12);
      gfx.lineBetween(30, 22, 22, 38);
      gfx.lineBetween(40, 25, 46, 42);

      gfx.generateTexture('ice_tile_2', 64, 64);
    }

    // Variant 3: Ancient Sub-Surface Frozen Air Spheres
    if (!this.textures.exists('ice_tile_3')) {
      gfx.clear();
      drawBaseIce();

      // Trapped subterranean micro-bubbles
      gfx.fillStyle(0x7dd3fc, 0.28);
      gfx.fillCircle(14, 22, 1.5);
      gfx.fillCircle(24, 38, 2);
      gfx.fillCircle(46, 18, 1);
      gfx.fillCircle(38, 48, 1.5);
      gfx.fillCircle(52, 40, 1.2);

      gfx.fillStyle(0xffffff, 0.25);
      gfx.fillCircle(23, 37, 0.8);

      gfx.generateTexture('ice_tile_3', 64, 64);
    }

    // Fallback/Legacy alias
    if (!this.textures.exists('ice_tile')) {
      gfx.clear();
      drawBaseIce();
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

    // -------------------------------------------------------------
    // 2. Northern Mountain Retaining Wall & Portal Architecture
    // -------------------------------------------------------------

    // 2a. Left Corner Buttress Tower (64x64)
    if (!this.textures.exists('wall_tower_left')) {
      gfx.clear();
      // Basalt stone core
      gfx.fillStyle(0x090f1b, 1);
      gfx.fillRect(0, 0, 64, 64);

      // Top snowpack (flush with mid-wall)
      gfx.fillStyle(0xf1f5f9, 0.95);
      gfx.fillRect(0, 0, 64, 8);
      gfx.fillStyle(0x38bdf8, 0.35);
      gfx.fillRect(0, 6, 64, 2);

      // Corner snowdrift banking on left
      gfx.fillStyle(0xf1f5f9, 0.9);
      gfx.fillTriangle(0, 0, 24, 0, 0, 14);

      // Chiseled corner stone quoins on left
      gfx.fillStyle(0x152338, 1);
      gfx.fillRect(2, 10, 20, 14);
      gfx.fillRect(2, 26, 26, 14);
      gfx.fillRect(2, 42, 20, 18);

      gfx.fillStyle(0x1c304d, 0.9);
      gfx.fillRect(2, 10, 20, 2);
      gfx.fillRect(2, 26, 26, 2);
      gfx.fillRect(2, 42, 20, 2);

      // Mid stone blocks on right side
      gfx.fillStyle(0x111c2e, 1);
      gfx.fillRect(24, 10, 38, 14);
      gfx.fillRect(30, 26, 32, 14);
      gfx.fillRect(24, 42, 38, 18);

      // Frost mortar lines
      gfx.lineStyle(1.5, 0x38bdf8, 0.25);
      gfx.lineBetween(0, 25, 64, 25);
      gfx.lineBetween(0, 41, 64, 41);
      gfx.lineBetween(23, 10, 23, 25);
      gfx.lineBetween(29, 26, 29, 41);
      gfx.lineBetween(23, 42, 23, 60);

      // Left drop-off edge shadow (anchoring into void)
      gfx.fillStyle(0x02050c, 0.85);
      gfx.fillRect(0, 0, 2, 64);

      // Contact shadow where wall meets ice floor
      gfx.fillStyle(0x020610, 0.7);
      gfx.fillRect(0, 60, 64, 4);

      gfx.generateTexture('wall_tower_left', 64, 64);
    }

    // 2b. Seamless Mid-Wall Segment (64x64)
    if (!this.textures.exists('wall_segment')) {
      gfx.clear();
      // Basalt stone core
      gfx.fillStyle(0x090f1b, 1);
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

    // 2c. Right Corner Buttress Tower (64x64)
    if (!this.textures.exists('wall_tower_right')) {
      gfx.clear();
      // Basalt stone core
      gfx.fillStyle(0x090f1b, 1);
      gfx.fillRect(0, 0, 64, 64);

      // Top snowpack
      gfx.fillStyle(0xf1f5f9, 0.95);
      gfx.fillRect(0, 0, 64, 8);
      gfx.fillStyle(0x38bdf8, 0.35);
      gfx.fillRect(0, 6, 64, 2);

      // Corner snowdrift banking on right
      gfx.fillStyle(0xf1f5f9, 0.9);
      gfx.fillTriangle(40, 0, 64, 0, 64, 14);

      // Mid stone blocks on left side
      gfx.fillStyle(0x111c2e, 1);
      gfx.fillRect(2, 10, 38, 14);
      gfx.fillRect(2, 26, 32, 14);
      gfx.fillRect(2, 42, 38, 18);

      // Chiseled corner stone quoins on right
      gfx.fillStyle(0x152338, 1);
      gfx.fillRect(42, 10, 20, 14);
      gfx.fillRect(36, 26, 26, 14);
      gfx.fillRect(42, 42, 20, 18);

      gfx.fillStyle(0x1c304d, 0.9);
      gfx.fillRect(42, 10, 20, 2);
      gfx.fillRect(36, 26, 26, 2);
      gfx.fillRect(42, 42, 20, 2);

      // Frost mortar lines
      gfx.lineStyle(1.5, 0x38bdf8, 0.25);
      gfx.lineBetween(0, 25, 64, 25);
      gfx.lineBetween(0, 41, 64, 41);
      gfx.lineBetween(41, 10, 41, 25);
      gfx.lineBetween(35, 26, 35, 41);
      gfx.lineBetween(41, 42, 41, 60);

      // Right drop-off edge shadow
      gfx.fillStyle(0x02050c, 0.85);
      gfx.fillRect(62, 0, 2, 64);

      // Contact shadow where wall meets ice
      gfx.fillStyle(0x020610, 0.7);
      gfx.fillRect(0, 60, 64, 4);

      gfx.generateTexture('wall_tower_right', 64, 64);
    }

    // 2d. Recessed Gateway Tunnel Interior (80x80, Depth 2 - Behind player)
    if (!this.textures.exists('tunnel_interior')) {
      gfx.clear();
      // Dark mountain tunnel chamber
      gfx.fillStyle(0x02050d, 1);
      gfx.fillRoundedRect(2, 0, 76, 80, 4);

      // Left perspective wall jamb
      gfx.fillStyle(0x0b1726, 1);
      gfx.beginPath();
      gfx.moveTo(2, 80);
      gfx.lineTo(20, 36);
      gfx.lineTo(20, 12);
      gfx.lineTo(2, 4);
      gfx.closePath();
      gfx.fillPath();

      // Right perspective wall jamb
      gfx.beginPath();
      gfx.moveTo(78, 80);
      gfx.lineTo(60, 36);
      gfx.lineTo(60, 12);
      gfx.lineTo(78, 4);
      gfx.closePath();
      gfx.fillPath();

      // Deep glowing mystical portal aperture in distance
      gfx.fillStyle(0x0284c7, 0.85);
      gfx.fillRoundedRect(22, 14, 36, 60, 6);

      gfx.fillStyle(0x38bdf8, 0.95);
      gfx.fillRoundedRect(26, 18, 28, 52, 4);

      gfx.fillStyle(0xffffff, 0.98);
      gfx.fillRoundedRect(32, 22, 16, 46, 3);

      // Perspective stone threshold ramp
      gfx.fillStyle(0x071626, 0.95);
      gfx.beginPath();
      gfx.moveTo(2, 80);
      gfx.lineTo(22, 72);
      gfx.lineTo(58, 72);
      gfx.lineTo(78, 80);
      gfx.closePath();
      gfx.fillPath();

      gfx.generateTexture('tunnel_interior', 80, 80);
    }

    // 2e. Grand Mountain Stone Arch Lintel (80x64, Depth 12 - In FRONT of player)
    if (!this.textures.exists('tunnel_lintel')) {
      gfx.clear();
      // Top snow crust (flush at 8px matching mid-wall height)
      gfx.fillStyle(0xf1f5f9, 0.95);
      gfx.fillRect(0, 0, 80, 8);
      gfx.fillStyle(0x38bdf8, 0.35);
      gfx.fillRect(0, 6, 80, 2);

      // Left and right stone columns flanking the arch
      gfx.fillStyle(0x111c2e, 1);
      gfx.fillRect(0, 8, 14, 56);
      gfx.fillRect(66, 8, 14, 56);

      gfx.fillStyle(0x17263d, 1);
      gfx.fillRect(2, 10, 10, 24);
      gfx.fillRect(68, 10, 10, 24);
      gfx.fillRect(2, 36, 10, 24);
      gfx.fillRect(68, 36, 10, 24);

      // Arch lintel stone beam across top
      gfx.fillStyle(0x15243a, 1);
      gfx.fillRect(14, 8, 52, 26);

      // Arched voussoir stone curve
      gfx.lineStyle(3, 0x1e3352, 1);
      gfx.beginPath();
      gfx.arc(40, 36, 26, Math.PI, 0, false);
      gfx.strokePath();

      // Frost trim around arch opening
      gfx.lineStyle(1.5, 0x38bdf8, 0.7);
      gfx.beginPath();
      gfx.arc(40, 36, 27, Math.PI, 0, false);
      gfx.strokePath();

      // Carved radiating stone wedge lines (voussoirs)
      gfx.lineStyle(1.5, 0x090f1b, 0.8);
      gfx.lineBetween(22, 22, 16, 14);
      gfx.lineBetween(31, 14, 28, 8);
      gfx.lineBetween(49, 14, 52, 8);
      gfx.lineBetween(58, 22, 64, 14);

      // Majestic Runic Keystone at apex
      gfx.fillStyle(0x1e3b5e, 1);
      gfx.beginPath();
      gfx.moveTo(33, 8);
      gfx.lineTo(47, 8);
      gfx.lineTo(44, 25);
      gfx.lineTo(36, 25);
      gfx.closePath();
      gfx.fillPath();

      // Glowing rune inside keystone
      gfx.fillStyle(0x38bdf8, 1);
      gfx.fillCircle(40, 16, 4.5);
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(40, 16, 2);

      gfx.generateTexture('tunnel_lintel', 80, 64);
    }

    // -------------------------------------------------------------
    // 3. 3D Glacial Monolith Front Cliff Face with Organic Icicles (64x40)
    // -------------------------------------------------------------

    // Helper to draw crystalline organic icicles
    const drawOrganicIcicle = (x: number, y: number, len: number, w: number): void => {
      // Outer translucent cyan body
      gfx.fillStyle(0x7dd3fc, 0.85);
      gfx.fillTriangle(x, y, x + w, y, x + w / 2, y + len);
      // Inner glowing core & specular highlight
      gfx.fillStyle(0xffffff, 0.95);
      gfx.fillTriangle(x + 1, y, x + w - 1, y, x + w / 2, y + len - 2);
    };

    // 3a. Left Corner Cliff Face
    if (!this.textures.exists('cliff_face_left')) {
      gfx.clear();
      // Frost rim where ice floor ends
      gfx.fillStyle(0x38bdf8, 0.6);
      gfx.fillRect(0, 0, 64, 3);

      // Deep stratified rock cliff
      gfx.fillStyle(0x040914, 1);
      gfx.fillRect(0, 3, 64, 28);

      // Corner drop-off contour
      gfx.fillStyle(0x02050c, 0.9);
      gfx.fillTriangle(0, 3, 14, 3, 0, 32);

      // Strata permafrost layers
      gfx.fillStyle(0x091728, 1);
      gfx.fillRect(8, 7, 56, 7);
      gfx.fillStyle(0x0284c7, 0.3);
      gfx.fillRect(12, 17, 52, 4);

      // Bottom abyssal fade
      gfx.fillStyle(0x02050b, 0.95);
      gfx.fillRect(0, 28, 64, 12);

      // Organic staggered icicles
      drawOrganicIcicle(12, 2, 16, 5);
      drawOrganicIcicle(22, 2, 9, 4);
      drawOrganicIcicle(34, 2, 18, 6);
      drawOrganicIcicle(54, 2, 11, 4);

      gfx.generateTexture('cliff_face_left', 64, 40);
    }

    // 3b. Mid Cliff Face (Staggered rugged crags)
    if (!this.textures.exists('cliff_face_mid')) {
      gfx.clear();
      // Frost rim where ice floor ends
      gfx.fillStyle(0x38bdf8, 0.6);
      gfx.fillRect(0, 0, 64, 3);

      // Deep stratified rock cliff
      gfx.fillStyle(0x040914, 1);
      gfx.fillRect(0, 3, 64, 28);

      // Strata permafrost layers
      gfx.fillStyle(0x091728, 1);
      gfx.fillRect(0, 7, 64, 7);
      gfx.fillStyle(0x0284c7, 0.3);
      gfx.fillRect(0, 17, 64, 4);

      // Bottom abyssal fade
      gfx.fillStyle(0x02050b, 0.95);
      gfx.fillRect(0, 28, 64, 12);

      // Organic staggered icicles
      drawOrganicIcicle(8, 2, 13, 4);
      drawOrganicIcicle(24, 2, 21, 6);
      drawOrganicIcicle(33, 2, 10, 4);
      drawOrganicIcicle(48, 2, 16, 5);
      drawOrganicIcicle(58, 2, 8, 3);

      gfx.generateTexture('cliff_face_mid', 64, 40);
    }

    // 3c. Right Corner Cliff Face
    if (!this.textures.exists('cliff_face_right')) {
      gfx.clear();
      // Frost rim where ice floor ends
      gfx.fillStyle(0x38bdf8, 0.6);
      gfx.fillRect(0, 0, 64, 3);

      // Deep stratified rock cliff
      gfx.fillStyle(0x040914, 1);
      gfx.fillRect(0, 3, 64, 28);

      // Corner drop-off contour
      gfx.fillStyle(0x02050c, 0.9);
      gfx.fillTriangle(64, 3, 50, 3, 64, 32);

      // Strata permafrost layers
      gfx.fillStyle(0x091728, 1);
      gfx.fillRect(0, 7, 56, 7);
      gfx.fillStyle(0x0284c7, 0.3);
      gfx.fillRect(0, 17, 52, 4);

      // Bottom abyssal fade
      gfx.fillStyle(0x02050b, 0.95);
      gfx.fillRect(0, 28, 64, 12);

      // Organic staggered icicles
      drawOrganicIcicle(6, 2, 14, 5);
      drawOrganicIcicle(18, 2, 20, 6);
      drawOrganicIcicle(40, 2, 12, 4);
      drawOrganicIcicle(50, 2, 15, 5);

      gfx.generateTexture('cliff_face_right', 64, 40);
    }

    // Fallback/Legacy alias
    if (!this.textures.exists('cliff_face')) {
      gfx.clear();
      gfx.fillStyle(0x040914, 1);
      gfx.fillRect(0, 0, 64, 36);
      drawOrganicIcicle(16, 2, 16, 5);
      drawOrganicIcicle(36, 2, 20, 6);
      gfx.generateTexture('cliff_face', 64, 36);
    }

    // 4. Exit Glyph Marker (64x64) for Tile (4, 0)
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

    // 5. Frost Skate Trail (64x64)
    if (!this.textures.exists('frost_trail')) {
      gfx.clear();
      gfx.fillStyle(0x38bdf8, 0.35);
      gfx.fillCircle(32, 32, 14);
      gfx.fillStyle(0xffffff, 0.4);
      gfx.fillCircle(32, 32, 8);
      gfx.generateTexture('frost_trail', 64, 64);
    }

    // -------------------------------------------------------------
    // 6. Arctic Hooded Wanderer (48x48) - Redesign without Cyclops Eye
    // -------------------------------------------------------------

    // 6a. Facing Down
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

    // 6b. Facing Up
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

    // 6c. Facing Right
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

    // 6d. Facing Left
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

    // 7. Ambient Snowflake (8x8)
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

