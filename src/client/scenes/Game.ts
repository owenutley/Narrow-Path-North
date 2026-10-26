import { Scene, GameObjects } from 'phaser';

type Team = 'player' | 'enemy' | 'neutral';

type BoardNode = {
  id: number;
  name: string;
  xRel: number;
  yRel: number;
  team: Team;
  units: number;
  production: number;
  maxUnits: number;
  neighbors: number[];
  circle: GameObjects.Arc | null;
  glow: GameObjects.Arc | null;
  text: GameObjects.Text | null;
  labelText: GameObjects.Text | null;
};

type MarchingSquad = {
  fromId: number;
  toId: number;
  team: Team;
  count: number;
  progress: number;
  speed: number;
  dot: GameObjects.Arc;
  countText: GameObjects.Text;
};

export class Game extends Scene {
  private nodes: BoardNode[] = [];
  private marchingSquads: MarchingSquad[] = [];
  private selectedNodeId: number | null = null;
  private pathGfx: GameObjects.Graphics | null = null;
  private hudText: GameObjects.Text | null = null;
  private statusText: GameObjects.Text | null = null;
  private enemyAiTimer: number = 0;
  private energy: number = 30;
  private isGameOver: boolean = false;

  constructor() {
    super('Game');
  }

  init(): void {
    this.nodes = [];
    this.marchingSquads = [];
    this.selectedNodeId = null;
    this.pathGfx = null;
    this.hudText = null;
    this.statusText = null;
    this.enemyAiTimer = 0;
    this.energy = 30;
    this.isGameOver = false;
  }

  create(): void {
    const { width, height } = this.scale;

    // Background setup
    this.cameras.main.setBackgroundColor(0x060a12);
    this.add.rectangle(width / 2, height / 2, width, height, 0x060a12);
    this.add.image(width / 2, height / 2, 'castle_bg').setAlpha(0.2).setDisplaySize(width, height);

    this.pathGfx = this.add.graphics();

    // Setup Symmetrical Node Mesh Layout
    this.setupNodes();

    // Create HUD
    this.createHud(width);

    // Resize Handler
    this.scale.on('resize', () => {
      this.refreshLayout();
    });

    this.refreshLayout();
  }

  private setupNodes(): void {
    // 7-Node symmetrical mountain pass layout
    this.nodes = [
      // 0: Player Base
      {
        id: 0,
        name: 'PLAYER CITADEL',
        xRel: 0.16,
        yRel: 0.5,
        team: 'player',
        units: 25,
        production: 2.0,
        maxUnits: 100,
        neighbors: [1, 2, 3],
        circle: null,
        glow: null,
        text: null,
        labelText: null,
      },
      // 1: North Ridge Outpost
      {
        id: 1,
        name: 'NORTH TOWER',
        xRel: 0.36,
        yRel: 0.28,
        team: 'neutral',
        units: 12,
        production: 1.0,
        maxUnits: 60,
        neighbors: [0, 2, 4],
        circle: null,
        glow: null,
        text: null,
        labelText: null,
      },
      // 2: Central Sanctuary
      {
        id: 2,
        name: 'MOUNTAIN SHRINE',
        xRel: 0.5,
        yRel: 0.5,
        team: 'neutral',
        units: 18,
        production: 2.5,
        maxUnits: 80,
        neighbors: [0, 1, 3, 4, 5, 6],
        circle: null,
        glow: null,
        text: null,
        labelText: null,
      },
      // 3: South Glacier Pass
      {
        id: 3,
        name: 'SOUTH TOWER',
        xRel: 0.36,
        yRel: 0.72,
        team: 'neutral',
        units: 12,
        production: 1.0,
        maxUnits: 60,
        neighbors: [0, 2, 5],
        circle: null,
        glow: null,
        text: null,
        labelText: null,
      },
      // 4: East Fortress North Gate
      {
        id: 4,
        name: 'EAST RIDGE',
        xRel: 0.64,
        yRel: 0.28,
        team: 'neutral',
        units: 12,
        production: 1.0,
        maxUnits: 60,
        neighbors: [1, 2, 6],
        circle: null,
        glow: null,
        text: null,
        labelText: null,
      },
      // 5: East Fortress South Gate
      {
        id: 5,
        name: 'EAST PASS',
        xRel: 0.64,
        yRel: 0.72,
        team: 'neutral',
        units: 12,
        production: 1.0,
        maxUnits: 60,
        neighbors: [3, 2, 6],
        circle: null,
        glow: null,
        text: null,
        labelText: null,
      },
      // 6: Enemy Citadel
      {
        id: 6,
        name: 'FROST CITADEL',
        xRel: 0.84,
        yRel: 0.5,
        team: 'enemy',
        units: 25,
        production: 2.0,
        maxUnits: 100,
        neighbors: [2, 4, 5],
        circle: null,
        glow: null,
        text: null,
        labelText: null,
      },
    ];

    const { width, height } = this.scale;

    this.nodes.forEach((node) => {
      const px = node.xRel * width;
      const py = node.yRel * height;

      const glow = this.add.circle(px, py, 34, 0x38bdf8, 0.2).setVisible(false);
      const circle = this.add
        .circle(px, py, 26, this.getTeamColor(node.team))
        .setStrokeStyle(2.5, 0xffffff, 0.8)
        .setInteractive({ useHandCursor: true });

      const text = this.add
        .text(px, py - 2, `${Math.floor(node.units)}`, {
          fontFamily: 'Outfit, sans-serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      const labelText = this.add
        .text(px, py + 34, node.name, {
          fontFamily: 'Outfit, sans-serif',
          fontSize: '11px',
          color: '#94a3b8',
        })
        .setOrigin(0.5);

      circle.on('pointerdown', () => {
        this.handleNodeClick(node.id);
      });

      node.circle = circle;
      node.glow = glow;
      node.text = text;
      node.labelText = labelText;
    });
  }

  private createHud(width: number): void {
    // Menu navigation button
    const backBtn = this.add
      .text(24, 20, '← MENU', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '14px',
        color: '#38bdf8',
        backgroundColor: '#0c2340',
        padding: { x: 12, y: 6 },
      })
      .setInteractive({ useHandCursor: true });

    backBtn.on('pointerdown', () => {
      this.scene.start('MainMenu');
    });

    this.hudText = this.add
      .text(width / 2, 26, 'STAGE 1: NARROW PASS • SELECT A BLUE CITADEL TO MARCH', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '14px',
        color: '#f8fafc',
      })
      .setOrigin(0.5);

    this.statusText = this.add
      .text(width - 24, 26, 'ENERGY: 30', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '14px',
        color: '#38bdf8',
      })
      .setOrigin(1, 0.5);
  }

  private handleNodeClick(clickedId: number): void {
    if (this.isGameOver) return;

    const clickedNode = this.nodes[clickedId];
    if (!clickedNode) return;

    // Case 1: No node currently selected
    if (this.selectedNodeId === null) {
      if (clickedNode.team === 'player' && clickedNode.units >= 2) {
        this.selectedNodeId = clickedId;
        this.updateSelectionGlow();
        if (this.hudText) {
          this.hudText.setText(`SELECTED ${clickedNode.name} • CLICK A CONNECTED NODE TO DISPATCH UNITS`);
        }
      }
      return;
    }

    // Case 2: Clicking the same node deselects it
    if (this.selectedNodeId === clickedId) {
      this.selectedNodeId = null;
      this.updateSelectionGlow();
      if (this.hudText) {
        this.hudText.setText('SELECT YOUR CITADEL TO MARCH UNITS');
      }
      return;
    }

    // Case 3: Clicking another node
    const sourceNode = this.nodes[this.selectedNodeId];
    if (sourceNode && sourceNode.neighbors.includes(clickedId)) {
      // Valid adjacent path! Send 50% of units
      const sendCount = Math.floor(sourceNode.units / 2);
      if (sendCount > 0) {
        sourceNode.units -= sendCount;
        this.dispatchTroops(sourceNode.id, clickedId, sourceNode.team, sendCount);
      }
    }

    // Deselect after dispatch or invalid click
    this.selectedNodeId = null;
    this.updateSelectionGlow();
  }

  private dispatchTroops(fromId: number, toId: number, team: Team, count: number): void {
    const from = this.nodes[fromId];
    if (!from) return;

    const { width, height } = this.scale;
    const startX = from.xRel * width;
    const startY = from.yRel * height;

    const dot = this.add.circle(startX, startY, 7, this.getTeamColor(team)).setStrokeStyle(1.5, 0xffffff);
    const countText = this.add
      .text(startX, startY - 12, `${count}`, {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '11px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.marchingSquads.push({
      fromId,
      toId,
      team,
      count,
      progress: 0,
      speed: 0.45, // takes ~2.2 seconds to reach destination
      dot,
      countText,
    });
  }

  override update(_time: number, delta: number): void {
    if (this.isGameOver) return;
    const dt = delta / 1000;

    // 1. Real-time unit generation based on tower control
    let playerProd = 0;
    this.nodes.forEach((node) => {
      if (node.team !== 'neutral' && node.units < node.maxUnits) {
        node.units += node.production * dt;
      }
      if (node.team === 'player') {
        playerProd += node.production;
      }
      if (node.text) {
        node.text.setText(`${Math.floor(node.units)}`);
      }
    });

    // 2. Real-time energy generation
    this.energy += (playerProd * 0.8) * dt;
    if (this.statusText) {
      this.statusText.setText(`ENERGY: ${Math.floor(this.energy)} (+${playerProd.toFixed(1)}/s)`);
    }

    // 3. Move marching squads along the paths
    const { width, height } = this.scale;
    for (let i = this.marchingSquads.length - 1; i >= 0; i--) {
      const squad = this.marchingSquads[i];
      if (!squad) continue;

      squad.progress += squad.speed * dt;

      const from = this.nodes[squad.fromId];
      const to = this.nodes[squad.toId];
      if (!from || !to) continue;

      const startX = from.xRel * width;
      const startY = from.yRel * height;
      const endX = to.xRel * width;
      const endY = to.yRel * height;

      const curX = startX + (endX - startX) * squad.progress;
      const curY = startY + (endY - startY) * squad.progress;

      squad.dot.setPosition(curX, curY);
      squad.countText.setPosition(curX, curY - 12);

      // Squad reached destination!
      if (squad.progress >= 1) {
        this.resolveArrival(squad);
        squad.dot.destroy();
        squad.countText.destroy();
        this.marchingSquads.splice(i, 1);
      }
    }

    // 4. Enemy Citadel AI (acts periodically)
    this.enemyAiTimer += dt;
    if (this.enemyAiTimer >= 4.0) {
      this.enemyAiTimer = 0;
      this.runEnemyAi();
    }
  }

  private resolveArrival(squad: MarchingSquad): void {
    const target = this.nodes[squad.toId];
    if (!target) return;

    if (target.team === squad.team) {
      // Reinforce friendly tower
      target.units += squad.count;
    } else {
      // Attack hostile/neutral tower
      if (squad.count >= target.units) {
        // Tower Captured!
        target.units = squad.count - target.units;
        target.team = squad.team;
        if (target.circle) {
          target.circle.setFillStyle(this.getTeamColor(target.team));
        }
        this.checkWinLoss();
      } else {
        target.units -= squad.count;
      }
    }
  }

  private runEnemyAi(): void {
    // Enemy searches for owned nodes with surplus troops
    const enemyNodes = this.nodes.filter((n) => n.team === 'enemy' && n.units >= 14);
    if (enemyNodes.length === 0) return;

    const source = enemyNodes[Math.floor(Math.random() * enemyNodes.length)];
    if (!source) return;

    // Find unowned or vulnerable neighbors
    const randomNeighbor = source.neighbors[Math.floor(Math.random() * source.neighbors.length)];
    if (randomNeighbor === undefined) return;

    const target = this.nodes[randomNeighbor];
    if (target && target.team !== 'enemy') {
      const sendCount = Math.floor(source.units * 0.5);
      if (sendCount > 0) {
        source.units -= sendCount;
        this.dispatchTroops(source.id, target.id, 'enemy', sendCount);
      }
    }
  }

  private checkWinLoss(): void {
    const playerCitadel = this.nodes[0];
    const enemyCitadel = this.nodes[6];

    if (enemyCitadel && enemyCitadel.team === 'player') {
      this.isGameOver = true;
      if (this.hudText) {
        this.hudText.setText('🏆 VICTORY! THE NORTHERN CITADEL HAS FALLEN!');
        this.hudText.setColor('#38bdf8');
      }
    } else if (playerCitadel && playerCitadel.team === 'enemy') {
      this.isGameOver = true;
      if (this.hudText) {
        this.hudText.setText('💀 DEFEAT! YOUR CITADEL HAS BEEN OVERRUN');
        this.hudText.setColor('#ef4444');
      }
    }
  }

  private updateSelectionGlow(): void {
    this.nodes.forEach((node) => {
      if (node.glow) {
        node.glow.setVisible(node.id === this.selectedNodeId);
      }
    });
  }

  private refreshLayout(): void {
    const { width, height } = this.scale;
    this.cameras.resize(width, height);

    // Reposition node visuals
    this.nodes.forEach((node) => {
      const px = node.xRel * width;
      const py = node.yRel * height;
      if (node.circle) node.circle.setPosition(px, py);
      if (node.glow) node.glow.setPosition(px, py);
      if (node.text) node.text.setPosition(px, py - 2);
      if (node.labelText) node.labelText.setPosition(px, py + 34);
    });

    // Draw mesh connection lines
    if (this.pathGfx) {
      this.pathGfx.clear();
      this.pathGfx.lineStyle(2, 0x1e293b, 0.8);

      const drawnEdges = new Set<string>();
      this.nodes.forEach((node) => {
        const ax = node.xRel * width;
        const ay = node.yRel * height;

        node.neighbors.forEach((nId) => {
          const edgeKey = [Math.min(node.id, nId), Math.max(node.id, nId)].join('-');
          if (!drawnEdges.has(edgeKey)) {
            drawnEdges.add(edgeKey);
            const neighbor = this.nodes[nId];
            if (!neighbor) return;

            const bx = neighbor.xRel * width;
            const by = neighbor.yRel * height;

            if (this.pathGfx) {
              this.pathGfx.beginPath();
              this.pathGfx.moveTo(ax, ay);
              this.pathGfx.lineTo(bx, by);
              this.pathGfx.strokePath();
            }
          }
        });
      });
    }

    if (this.hudText) {
      this.hudText.setPosition(width / 2, 26);
    }
    if (this.statusText) {
      this.statusText.setPosition(width - 24, 26);
    }
  }

  private getTeamColor(team: Team): number {
    switch (team) {
      case 'player':
        return 0x0284c7; // Icy Cyan/Blue
      case 'enemy':
        return 0xd93900; // Crimson/Orange
      case 'neutral':
      default:
        return 0x475569; // Slate Gray
    }
  }
}
