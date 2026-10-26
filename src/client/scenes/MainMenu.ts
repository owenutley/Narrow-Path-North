import { Scene, GameObjects } from 'phaser';

type PreviewNode = {
  x: number;
  y: number;
  label: string;
  color: number;
  ring: GameObjects.Arc | null;
  text: GameObjects.Text | null;
};

export class MainMenu extends Scene {
  private bgImage: GameObjects.Image | null = null;
  private bgOverlay: GameObjects.Rectangle | null = null;
  private snowEmitter: GameObjects.Particles.ParticleEmitter | null = null;
  private titleText: GameObjects.Text | null = null;
  private subtitleText: GameObjects.Text | null = null;
  private badgeText: GameObjects.Text | null = null;
  private startButtonContainer: GameObjects.Container | null = null;
  private cardBg: GameObjects.Rectangle | null = null;
  private directivesTexts: GameObjects.Text[] = [];
  private pathGraphics: GameObjects.Graphics | null = null;
  private previewNodes: PreviewNode[] = [];

  constructor() {
    super('MainMenu');
  }

  init(): void {
    this.bgImage = null;
    this.bgOverlay = null;
    this.snowEmitter = null;
    this.titleText = null;
    this.subtitleText = null;
    this.badgeText = null;
    this.startButtonContainer = null;
    this.cardBg = null;
    this.directivesTexts = [];
    this.pathGraphics = null;
    this.previewNodes = [];
  }

  create(): void {
    const { width, height } = this.scale;

    // 1. Background Image with Castle Art
    if (this.textures.exists('castle_bg')) {
      this.bgImage = this.add.image(width / 2, height / 2, 'castle_bg');
    }
    this.bgOverlay = this.add.rectangle(width / 2, height / 2, width, height, 0x060a12, this.bgImage ? 0.78 : 1);

    // 2. Ambient Snow Particles
    this.snowEmitter = this.add.particles(0, 0, 'snowflake', {
      x: { min: 0, max: width },
      y: -10,
      lifespan: 6000,
      speedY: { min: 40, max: 90 },
      speedX: { min: -15, max: 15 },
      scale: { min: 0.3, max: 0.9 },
      alpha: { start: 0.8, end: 0.1 },
      quantity: 1,
      frequency: 200,
    });

    // 3. Node Mesh Preview Graphics
    this.pathGraphics = this.add.graphics();
    this.setupPreviewNodes();

    // 4. Header UI
    this.badgeText = this.add
      .text(width / 2, height * 0.14, 'DEVVIT REAL-TIME STRATEGY', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '13px',
        color: '#38bdf8',
        backgroundColor: '#0c2340',
        padding: { x: 12, y: 5 },
      })
      .setOrigin(0.5);

    this.titleText = this.add
      .text(width / 2, height * 0.22, 'NARROW PATH NORTH', {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '44px',
        color: '#f8fafc',
        stroke: '#0369a1',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(width / 2, height * 0.29, 'Real-time Node Conquest • Claim the Towers • Conquer the Ridge', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '16px',
        color: '#94a3b8',
        align: 'center',
      })
      .setOrigin(0.5);

    // 5. Directives Briefing Card
    this.createDirectivesCard(width, height);

    // 6. Start Journey Button
    this.createStartButton(width, height);

    // 7. Responsive scaling handler
    this.scale.on('resize', () => {
      this.refreshLayout();
    });

    this.refreshLayout();
  }

  private setupPreviewNodes(): void {
    // 5 preview nodes demonstrating the mesh topology
    this.previewNodes = [
      { x: 0.22, y: 0.52, label: 'YOU', color: 0x38bdf8, ring: null, text: null },
      { x: 0.36, y: 0.44, label: 'NORTH PASS', color: 0x94a3b8, ring: null, text: null },
      { x: 0.5, y: 0.52, label: 'SHRINE', color: 0x94a3b8, ring: null, text: null },
      { x: 0.36, y: 0.6, label: 'SOUTH RIDGE', color: 0x94a3b8, ring: null, text: null },
      { x: 0.78, y: 0.52, label: 'ENEMY', color: 0xef4444, ring: null, text: null },
    ];
  }

  private createDirectivesCard(width: number, height: number): void {
    const cardY = height * 0.52;
    this.cardBg = this.add
      .rectangle(width / 2, cardY, Math.min(580, width * 0.88), 170, 0x0b1324, 0.75)
      .setStrokeStyle(1.5, 0x1e3a5f);

    const directives = [
      '⚡ ENERGY PRODUCTION: Captured towers generate supplies over time.',
      '⚔️ PATH MARCH: Command units along narrow mountain trails to claim territory.',
      '🏰 FORTRESS CONQUEST: Outmaneuver enemy forces and capture their citadel.',
    ];

    directives.forEach((text, i) => {
      const line = this.add
        .text(width / 2, cardY - 45 + i * 36, text, {
          fontFamily: 'Outfit, sans-serif',
          fontSize: '14px',
          color: '#cbd5e1',
          align: 'center',
        })
        .setOrigin(0.5);
      this.directivesTexts.push(line);
    });
  }

  private createStartButton(width: number, height: number): void {
    const btnY = height * 0.76;
    const btnContainer = this.add.container(width / 2, btnY);

    const btnWidth = 260;
    const btnHeight = 54;

    const bgShadow = this.add
      .rectangle(0, 4, btnWidth, btnHeight, 0x0284c7, 0.4)
      .setOrigin(0.5);

    const bgRect = this.add
      .rectangle(0, 0, btnWidth, btnHeight, 0x0284c7)
      .setStrokeStyle(2, 0x7dd3fc)
      .setOrigin(0.5);

    const playLabel = this.add
      .text(0, 0, '▶  START JOURNEY', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '18px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    btnContainer.add([bgShadow, bgRect, playLabel]);
    btnContainer.setSize(btnWidth, btnHeight);
    btnContainer.setInteractive({ useHandCursor: true });

    // Interactive button animations
    btnContainer.on('pointerover', () => {
      bgRect.setFillStyle(0x0ea5e9);
      bgRect.setStrokeStyle(2.5, 0xffffff);
      btnContainer.setScale(1.05);
    });

    btnContainer.on('pointerout', () => {
      bgRect.setFillStyle(0x0284c7);
      bgRect.setStrokeStyle(2, 0x7dd3fc);
      btnContainer.setScale(1);
    });

    btnContainer.on('pointerdown', () => {
      btnContainer.setScale(0.96);
      this.cameras.main.fade(350, 0, 0, 0);
      this.time.delayedCall(350, () => {
        this.scene.start('Game');
      });
    });

    this.startButtonContainer = btnContainer;
  }

  private refreshLayout(): void {
    const { width, height } = this.scale;
    this.cameras.resize(width, height);

    if (this.bgImage) {
      this.bgImage.setPosition(width / 2, height / 2);
      const imgWidth = this.bgImage.width;
      const imgHeight = this.bgImage.height;
      if (imgWidth > 0 && imgHeight > 0) {
        const scale = Math.max(width / imgWidth, height / imgHeight);
        this.bgImage.setScale(scale);
      }
    }

    if (this.bgOverlay) {
      this.bgOverlay.setPosition(width / 2, height / 2);
      this.bgOverlay.setSize(width, height);
    }

    if (this.snowEmitter) {
      this.snowEmitter.setPosition(0, 0);
    }

    const scaleFactor = Math.min(width / 1024, height / 768);
    const clampedScale = Math.max(0.7, Math.min(1.15, scaleFactor));

    if (this.badgeText) {
      this.badgeText.setPosition(width / 2, height * 0.12).setScale(clampedScale);
    }

    if (this.titleText) {
      this.titleText.setPosition(width / 2, height * 0.22).setScale(clampedScale);
    }

    if (this.subtitleText) {
      this.subtitleText.setPosition(width / 2, height * 0.31).setScale(clampedScale);
    }

    const cardY = height * 0.52;
    if (this.cardBg) {
      this.cardBg.setPosition(width / 2, cardY).setScale(clampedScale);
    }

    this.directivesTexts.forEach((txt, i) => {
      txt.setPosition(width / 2, cardY + (-40 + i * 36) * clampedScale).setScale(clampedScale);
    });

    if (this.startButtonContainer) {
      this.startButtonContainer.setPosition(width / 2, height * 0.78).setScale(clampedScale);
    }

    // Draw ambient mesh connections in background
    if (this.pathGraphics) {
      this.pathGraphics.clear();
      this.pathGraphics.lineStyle(1.5, 0x38bdf8, 0.2);

      const pts = this.previewNodes.map((n) => ({
        x: n.x * width,
        y: n.y * height,
        color: n.color,
      }));

      const p0 = pts[0];
      const p1 = pts[1];
      const p2 = pts[2];
      const p3 = pts[3];
      const p4 = pts[4];

      if (p0 && p1 && p2 && p3 && p4) {
        this.drawPath(p0, p1);
        this.drawPath(p0, p2);
        this.drawPath(p0, p3);
        this.drawPath(p1, p2);
        this.drawPath(p3, p2);
        this.drawPath(p1, p4);
        this.drawPath(p2, p4);
        this.drawPath(p3, p4);

        pts.forEach((p) => {
          if (this.pathGraphics) {
            this.pathGraphics.fillStyle(p.color, 0.4);
            this.pathGraphics.fillCircle(p.x, p.y, 8 * clampedScale);
            this.pathGraphics.lineStyle(2, p.color, 0.85);
            this.pathGraphics.strokeCircle(p.x, p.y, 14 * clampedScale);
          }
        });
      }
    }
  }

  private drawPath(a: { x: number; y: number }, b: { x: number; y: number }): void {
    if (!this.pathGraphics) return;
    this.pathGraphics.beginPath();
    this.pathGraphics.moveTo(a.x, a.y);
    this.pathGraphics.lineTo(b.x, b.y);
    this.pathGraphics.strokePath();
  }
}
