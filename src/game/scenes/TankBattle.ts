import { Scene } from 'phaser';
import { PlayerTank } from '../sprites/PlayerTank';
import { EnemyTank, EnemyTankType } from '../sprites/EnemyTank';
import { PlayerBullet, EnemyBullet } from '../sprites/TankBullet';
import { TankDirection } from '../sprites/Tank';

const TILE_WIDTH = 16;
const TILE_HEIGHT = 16;
const ENEMY_NUMBER = 20;
const GAME_WIDTH = 416;  // Game area is 26x26 tiles = 416x416
const GAME_HEIGHT = 416;
const SCORE_PANEL_X = 416;  // Score panel starts at x=416
const SCORE_PANEL_WIDTH = 96;

export class TankBattle extends Scene {
    // Groups
    private playerGroup!: Phaser.GameObjects.Group;
    private enemyGroup!: Phaser.GameObjects.Group;
    private playerBulletGroup!: Phaser.GameObjects.Group;
    private enemyBulletGroup!: Phaser.GameObjects.Group;
    private brickGroup!: Phaser.Physics.Arcade.Group;
    private ironGroup!: Phaser.Physics.Arcade.Group;
    private grassGroup!: Phaser.GameObjects.Group;
    private watervGroup!: Phaser.Physics.Arcade.Group;
    private waterhGroup!: Phaser.Physics.Arcade.Group;

    // Players
    private player1?: PlayerTank;
    private player2?: PlayerTank;

    // Enemy spawning
    private enemyCount: number = 0;
    private enemyTimer?: Phaser.Time.TimerEvent;
    private enemySpawnPoints: Array<{ x: number; y: number }> = [];
    private playerSpawnPoints: Array<{ x: number; y: number }> = [];

    // Game state
    private currentLevel: number = 1;
    private gameOver: boolean = false;
    private playerNum: number = 1; // 1 or 2 players
    private score: number = 0;
    private isPaused: boolean = false;

    // Nest
    private nest?: Phaser.Physics.Arcade.Sprite;

    // UI elements
    private scoreText?: Phaser.GameObjects.Text;
    private enemyCountText?: Phaser.GameObjects.Text;
    private levelText?: Phaser.GameObjects.Text;

    constructor() {
        super('TankBattle');
    }

    init(data: { playerNum?: number; level?: number; score?: number }) {
        this.playerNum = data.playerNum || 1;
        this.currentLevel = data.level || 1;
        this.score = data.score || 0; // Carry over score from previous level
        this.gameOver = false;
        this.enemyCount = 0;
    }

    create() {
        // Set background color
        this.cameras.main.setBackgroundColor('#000000');

        // Set camera to show full game area including UI panel (512x416)
        this.cameras.main.setViewport(0, 0, 512, 416);
        // Physics bounds only cover the game area (not the UI panel)
        this.physics.world.setBounds(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // Initialize spawn points
        this.initSpawnPoints();

        // Create groups
        this.createGroups();

        // Create nest (base)
        this.createNest();

        // Load level map
        this.loadLevel(this.currentLevel);

        // Create players
        this.createPlayers();

        // Start enemy spawning
        this.startEnemySpawning();

        // Setup collisions
        this.setupCollisions();

        // Create UI
        this.createUI();

        // Setup keyboard controls
        this.setupKeyboardControls();
    }

    private setupKeyboardControls() {
        // ESC or P key to pause
        this.input.keyboard?.on('keydown-ESC', () => this.togglePause());
        this.input.keyboard?.on('keydown-P', () => this.togglePause());
    }

    private togglePause() {
        if (this.gameOver) return;

        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            // Pause physics
            this.physics.pause();

            // Show pause text
            const pauseText = this.add.text(
                GAME_WIDTH / 2,
                GAME_HEIGHT / 2,
                'PAUSED\n\nPress P or ESC to resume',
                {
                    fontFamily: 'Arial',
                    fontSize: '32px',
                    color: '#ffffff',
                    align: 'center',
                    backgroundColor: '#000000',
                    padding: { x: 20, y: 20 }
                }
            );
            pauseText.setOrigin(0.5, 0.5);
            pauseText.setName('pauseText');
        } else {
            // Resume physics
            this.physics.resume();

            // Remove pause text
            const pauseText = this.children.getByName('pauseText');
            if (pauseText) {
                pauseText.destroy();
            }
        }
    }

    private createUI() {
        // Create gray background for score panel
        const scorePanel = this.add.rectangle(
            SCORE_PANEL_X,
            0,
            SCORE_PANEL_WIDTH,
            GAME_HEIGHT,
            0x999999
        );
        scorePanel.setOrigin(0, 0);
        scorePanel.setDepth(100); // Set high depth to be visible

        // Enable physics for score panel (for collisions)
        this.physics.add.existing(scorePanel, true);

        // Enemy tank icons (20 tanks, 2 per row, 10 rows)
        for (let i = 0; i < ENEMY_NUMBER; i++) {
            const x = SCORE_PANEL_X + 30 + (i % 2) * 20;
            const y = 20 + Math.floor(i / 2) * 20;
            const enemyIcon = this.add.image(x, y, 'enemyScoreTank');
            enemyIcon.setName(`enemyIcon${i}`);
            enemyIcon.setDepth(101); // Above background
        }

        // Player 1 info
        const p1Logo = this.add.image(SCORE_PANEL_X + 30, 250, 'player1Logo');
        p1Logo.setDepth(101);
        const p1Tank = this.add.image(SCORE_PANEL_X + 30, 270, 'playerScoreTank');
        p1Tank.setDepth(101);
        const p1LifeText = this.add.text(SCORE_PANEL_X + 60, 272, '3', {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#000000'
        });
        p1LifeText.setDepth(101);

        // Player 2 info
        const p2Logo = this.add.image(SCORE_PANEL_X + 30, 300, 'player2Logo');
        p2Logo.setDepth(101);
        const p2Tank = this.add.image(SCORE_PANEL_X + 30, 320, 'playerScoreTank');
        p2Tank.setDepth(101);
        const p2LifeText = this.add.text(SCORE_PANEL_X + 60, 322, '0', {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#000000'
        });
        p2LifeText.setDepth(101);

        // Flag and level number
        const flag = this.add.image(SCORE_PANEL_X + 30, 350, 'flag');
        flag.setDepth(101);
        this.levelText = this.add.text(SCORE_PANEL_X + 55, 357, this.currentLevel.toString(), {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#000000'
        });
        this.levelText.setDepth(101);
    }

    private updateUI() {
        // UI is now updated through other methods (enemy icons disappear when killed)
    }

    private removeEnemyIcon() {
        // Hide one enemy icon from the top
        for (let i = ENEMY_NUMBER - 1; i >= 0; i--) {
            const icon = this.children.getByName(`enemyIcon${i}`);
            if (icon && icon.visible) {
                icon.setVisible(false);
                break;
            }
        }
    }

    update() {
        // Don't update if paused
        if (this.isPaused) return;

        // Update player
        if (this.player1 && this.player1.active) {
            this.player1.update();
        }

        if (this.player2 && this.player2.active) {
            this.player2.update();
        }

        // Update UI
        this.updateUI();

        // Check win/lose conditions
        this.checkGameState();
    }

    private initSpawnPoints() {
        // Enemy spawn points (top of screen)
        this.enemySpawnPoints = [
            { x: TILE_WIDTH, y: TILE_HEIGHT },
            { x: 13 * TILE_WIDTH, y: TILE_HEIGHT },
            { x: 25 * TILE_WIDTH, y: TILE_HEIGHT }
        ];

        // Player spawn points (bottom of screen)
        this.playerSpawnPoints = [
            { x: 9 * TILE_WIDTH, y: GAME_HEIGHT - TILE_HEIGHT },
            { x: 17 * TILE_WIDTH, y: GAME_HEIGHT - TILE_HEIGHT }
        ];
    }

    private createGroups() {
        // Create game object groups
        this.playerGroup = this.add.group();
        this.enemyGroup = this.add.group();
        this.playerBulletGroup = this.add.group();
        this.enemyBulletGroup = this.add.group();
        this.grassGroup = this.add.group();

        // Create physics groups for collidable tiles
        this.brickGroup = this.physics.add.group();
        this.ironGroup = this.physics.add.group();
        this.watervGroup = this.physics.add.group();
        this.waterhGroup = this.physics.add.group();
    }

    private createNest() {
        const nestPosition = {
            x: 13 * TILE_WIDTH,
            y: GAME_HEIGHT - TILE_HEIGHT
        };

        this.nest = this.physics.add.sprite(nestPosition.x, nestPosition.y, 'nest');
        this.nest.setOrigin(0.5, 0.5);

        if (this.nest.body) {
            const body = this.nest.body as Phaser.Physics.Arcade.Body;
            body.setImmovable(true);
        }
    }

    private createPlayers() {
        // Create Player 1
        this.player1 = new PlayerTank(
            this,
            this.playerSpawnPoints[0].x,
            this.playerSpawnPoints[0].y,
            'player1',
            { speed: 100, player: 1 }
        );
        this.player1.bulletGroup = this.playerBulletGroup;
        this.playerGroup.add(this.player1);

        // Create Player 2 if 2-player mode
        if (this.playerNum === 2) {
            this.player2 = new PlayerTank(
                this,
                this.playerSpawnPoints[1].x,
                this.playerSpawnPoints[1].y,
                'player2',
                { speed: 100, player: 2 }
            );
            this.player2.bulletGroup = this.playerBulletGroup;
            this.playerGroup.add(this.player2);
        }
    }

    private loadLevel(level: number) {
        const levelKey = `level${level}`;
        const levelData = this.cache.json.get(levelKey);

        if (!levelData) {
            console.error(`Level ${level} data not found!`);
            return;
        }

        // Map type codes to texture keys
        const keyMap: { [key: number]: string } = {
            1: 'brick',
            2: 'iron',
            3: 'grass',
            4: 'waterv',
            5: 'waterh'
        };

        // Load the level (26x26 grid)
        for (let row = 0; row < levelData.length; row++) {
            for (let col = 0; col < levelData[row].length; col++) {
                const tileType = levelData[row][col];

                if (tileType !== 0) {
                    const textureKey = keyMap[tileType];
                    if (!textureKey) continue;

                    const x = col * TILE_WIDTH;
                    const y = row * TILE_HEIGHT;

                    let tile;

                    // Grass doesn't need physics
                    if (tileType === 3) {
                        tile = this.grassGroup.create(x, y, textureKey);
                        tile.setOrigin(0, 0);
                    } else {
                        // Create tile in the appropriate physics group
                        let group;
                        if (tileType === 1) group = this.brickGroup;
                        else if (tileType === 2) group = this.ironGroup;
                        else if (tileType === 4) group = this.watervGroup;
                        else if (tileType === 5) group = this.waterhGroup;

                        if (group) {
                            tile = group.create(x, y, textureKey);
                            tile.setOrigin(0, 0);
                            const body = tile.body as Phaser.Physics.Arcade.Body;
                            body.setImmovable(true);
                        }
                    }
                }
            }
        }
    }

    private startEnemySpawning() {
        this.enemyTimer = this.time.addEvent({
            delay: 2000, // Spawn every 2 seconds
            callback: this.generateOneEnemy,
            callbackScope: this,
            loop: true
        });
    }

    private generateOneEnemy() {
        // Check if we've spawned all enemies
        if (this.enemyCount >= ENEMY_NUMBER) {
            if (this.enemyTimer) {
                this.enemyTimer.remove();
            }
            return;
        }

        // Check if there are less than 3 enemies on screen
        const activeEnemies = this.enemyGroup.getChildren().filter(
            (enemy) => (enemy as EnemyTank).active
        );

        if (activeEnemies.length < 3) {
            this.enemyCount++;

            // Determine enemy type randomly
            const probability = Math.random();
            let tankType: EnemyTankType;
            if (probability < 0.5) {
                tankType = EnemyTankType.NORMAL;
            } else if (probability < 0.8) {
                tankType = EnemyTankType.FAST;
            } else {
                tankType = EnemyTankType.STRONG;
            }

            // Determine if this enemy drops power-up
            const award = Math.random() > 0.5 ? 1 : 0;

            // Find a valid spawn position
            const position = this.generateEnemyPosition();

            // Create enemy
            const enemy = new EnemyTank(this, position.x, position.y, 'enemy', {
                speed: tankType === EnemyTankType.FAST ? 200 : 100,
                type: tankType,
                award: award
            });

            enemy.bulletGroup = this.enemyBulletGroup;
            this.enemyGroup.add(enemy);
        }
    }

    private generateEnemyPosition(): { x: number; y: number } {
        let validPosition = false;
        let position = { x: 0, y: 0 };

        while (!validPosition) {
            // Pick random spawn point
            const spawnPoint = Phaser.Math.RND.pick(this.enemySpawnPoints);
            position = { x: spawnPoint.x, y: spawnPoint.y };

            // Check if any enemy is too close
            const enemies = this.enemyGroup.getChildren() as EnemyTank[];
            validPosition = !enemies.some((enemy) => {
                if (!enemy.active) return false;
                const distance = Phaser.Math.Distance.Between(
                    enemy.x,
                    enemy.y,
                    position.x,
                    position.y
                );
                return distance < TILE_WIDTH * 2;
            });
        }

        return position;
    }

    private setupCollisions() {
        // Player vs walls
        if (this.player1) {
            this.physics.add.collider(this.player1, this.brickGroup);
            this.physics.add.collider(this.player1, this.ironGroup);
            this.physics.add.collider(this.player1, this.watervGroup);
            this.physics.add.collider(this.player1, this.waterhGroup);
            this.physics.add.collider(this.player1, this.nest);
        }

        if (this.player2) {
            this.physics.add.collider(this.player2, this.brickGroup);
            this.physics.add.collider(this.player2, this.ironGroup);
            this.physics.add.collider(this.player2, this.watervGroup);
            this.physics.add.collider(this.player2, this.waterhGroup);
            this.physics.add.collider(this.player2, this.nest);
        }

        // Enemy vs walls and nest
        this.physics.add.collider(this.enemyGroup, this.brickGroup);
        this.physics.add.collider(this.enemyGroup, this.ironGroup);
        this.physics.add.collider(this.enemyGroup, this.watervGroup);
        this.physics.add.collider(this.enemyGroup, this.waterhGroup);
        if (this.nest) {
            this.physics.add.collider(this.enemyGroup, this.nest);
        }

        // Tanks vs tanks
        this.physics.add.collider(this.playerGroup, this.enemyGroup);
        this.physics.add.collider(this.enemyGroup, this.enemyGroup);

        // Player bullets vs walls
        this.physics.add.overlap(
            this.playerBulletGroup,
            this.brickGroup,
            this.bulletHitBrick as any,
            undefined,
            this
        );
        this.physics.add.overlap(
            this.playerBulletGroup,
            this.ironGroup,
            this.bulletHitIron as any,
            undefined,
            this
        );
        if (this.nest) {
            this.physics.add.overlap(
                this.playerBulletGroup,
                this.nest,
                this.bulletHitNest as any,
                undefined,
                this
            );
        }

        // Player bullets vs enemies
        this.physics.add.overlap(
            this.playerBulletGroup,
            this.enemyGroup,
            this.playerBulletHitEnemy as any,
            undefined,
            this
        );

        // Enemy bullets vs walls
        this.physics.add.overlap(
            this.enemyBulletGroup,
            this.brickGroup,
            this.bulletHitBrick as any,
            undefined,
            this
        );
        this.physics.add.overlap(
            this.enemyBulletGroup,
            this.ironGroup,
            this.bulletHitIron as any,
            undefined,
            this
        );
        if (this.nest) {
            this.physics.add.overlap(
                this.enemyBulletGroup,
                this.nest,
                this.bulletHitNest as any,
                undefined,
                this
            );
        }

        // Enemy bullets vs players
        this.physics.add.overlap(
            this.enemyBulletGroup,
            this.playerGroup,
            this.enemyBulletHitPlayer as any,
            undefined,
            this
        );

        // Bullets vs bullets
        this.physics.add.overlap(
            this.playerBulletGroup,
            this.enemyBulletGroup,
            this.bulletHitBullet as any,
            undefined,
            this
        );
    }

    // Collision handlers
    private bulletHitBrick(
        bulletObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
        brickObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
    ) {
        const bullet = bulletObj as any;
        const brick = brickObj as Phaser.Physics.Arcade.Sprite;

        if (bullet.active) {
            bullet.kill();
            brick.destroy();
            // TODO: Play brick hit sound
        }
    }

    private bulletHitIron(
        bulletObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
        ironObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
    ) {
        const bullet = bulletObj as any;
        const iron = ironObj as Phaser.Physics.Arcade.Sprite;

        if (bullet.active) {
            bullet.kill();

            // Only destroy iron if bullet can hit it
            if (bullet.canHitIron) {
                iron.destroy();
            }

            // TODO: Play iron hit sound
        }
    }

    private bulletHitNest(
        bulletObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
        nestObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
    ) {
        const bullet = bulletObj as any;

        if (bullet.active && this.nest) {
            bullet.kill();
            this.nest.setTexture('nest_dead');
            this.nest.setActive(false);
            // TODO: Play nest destroyed sound
            this.endGame(false);
        }
    }

    private playerBulletHitEnemy(
        bulletObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
        enemyObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
    ) {
        const bullet = bulletObj as any;
        const enemy = enemyObj as EnemyTank;

        if (bullet.active && enemy.active) {
            bullet.kill();

            // Check if enemy will die
            const enemyLife = (enemy as any).life;
            if (enemyLife <= 1) {
                // Add score based on enemy type
                const enemyType = (enemy as any).enemyProperties.type;
                if (enemyType === 0) {
                    this.score += 100; // Normal tank
                } else if (enemyType === 1) {
                    this.score += 200; // Fast tank
                } else if (enemyType === 2) {
                    this.score += 300; // Strong tank
                }

                // Remove one enemy icon from UI
                this.removeEnemyIcon();
            }

            enemy.hited(bullet.owner || 'player1');
        }
    }

    private enemyBulletHitPlayer(
        bulletObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
        playerObj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
    ) {
        const bullet = bulletObj as any;
        const player = playerObj as PlayerTank;

        if (bullet.active && player.active) {
            bullet.kill();
            player.hited();
        }
    }

    private bulletHitBullet(
        bullet1Obj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile,
        bullet2Obj: Phaser.Types.Physics.Arcade.GameObjectWithBody | Phaser.Tilemaps.Tile
    ) {
        const bullet1 = bullet1Obj as any;
        const bullet2 = bullet2Obj as any;

        if (bullet1.active && bullet2.active) {
            bullet1.kill();
            bullet2.kill();
        }
    }

    private checkGameState() {
        // Check if nest is destroyed
        if (this.nest && !this.nest.active) {
            this.endGame(false);
        }

        // Check if all enemies defeated
        if (this.enemyCount >= ENEMY_NUMBER) {
            const activeEnemies = this.enemyGroup.getChildren().filter(
                (enemy) => (enemy as EnemyTank).active
            );
            if (activeEnemies.length === 0) {
                this.endGame(true);
            }
        }

        // Check if all players dead
        const player1Dead = !this.player1 || !this.player1.active;
        const player2Dead = this.playerNum === 1 || !this.player2 || !this.player2.active;
        if (player1Dead && player2Dead) {
            this.endGame(false);
        }
    }

    private endGame(victory: boolean) {
        if (this.gameOver) return;

        this.gameOver = true;

        // Stop enemy spawning
        if (this.enemyTimer) {
            this.enemyTimer.remove();
        }

        // Pause physics
        this.physics.pause();

        // Show end game message
        const message = victory ? 'STAGE CLEAR!' : 'GAME OVER';
        const color = victory ? '#00ff00' : '#ff0000';

        const endText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, message, {
            fontFamily: 'Arial Black',
            fontSize: '48px',
            color: color,
            stroke: '#000000',
            strokeThickness: 8,
            align: 'center'
        });
        endText.setOrigin(0.5, 0.5);
        endText.setDepth(1000);

        if (victory) {
            // Show stage cleared message and proceed to next level
            this.time.delayedCall(3000, () => {
                const nextLevel = this.currentLevel + 1;

                // If completed all 15 levels, show victory screen
                if (nextLevel > 15) {
                    this.scene.start('Victory', {
                        score: this.score,
                        level: this.currentLevel,
                        totalScore: this.score
                    });
                } else {
                    // Otherwise, start next level
                    this.scene.start('TankBattle', {
                        playerNum: this.playerNum,
                        level: nextLevel,
                        score: this.score
                    });
                }
            });
        } else {
            // Show game over screen
            this.time.delayedCall(3000, () => {
                this.scene.start('GameOver', { score: this.score });
            });
        }
    }
}