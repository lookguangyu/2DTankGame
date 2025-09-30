import Phaser from 'phaser';
import { Tank, TankDirection, TankProperties } from './Tank';
import { EnemyBullet } from './TankBullet';

export enum EnemyTankType {
    NORMAL = 0,
    FAST = 1,
    STRONG = 2
}

export interface EnemyTankProperties extends TankProperties {
    type: EnemyTankType;
    award?: number; // 0 or 1, whether this tank drops power-up
}

export class EnemyTank extends Tank {
    protected enemyProperties: EnemyTankProperties;
    protected life: number = 1;
    protected dirs: TankDirection[] = [
        TankDirection.UP,
        TankDirection.DOWN,
        TankDirection.LEFT,
        TankDirection.RIGHT
    ];
    protected turnTimer?: Phaser.Time.TimerEvent;
    protected fireTimer?: Phaser.Time.TimerEvent;
    public bulletGroup!: Phaser.GameObjects.Group;

    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        texture: string,
        properties: EnemyTankProperties
    ) {
        super(scene, x, y, texture, properties);

        this.enemyProperties = properties;

        // Initialize at birth position but invisible
        this.setVisible(false);
        this.setActive(false);

        this.rebirth(x, y, properties);
    }

    update() {
        if (!this.active) return;

        // Collision will be handled by scene
    }

    hited(playerKey: string) {
        // Drop award if this tank has one
        if (this.enemyProperties.award) {
            this.enemyProperties.award = 0;
            // TODO: Generate award sound and power-up
            console.log('Generate power-up!');
        }

        this.life--;

        if (this.life === 0) {
            this.dead(playerKey);
        } else {
            // Strong tank changes animation when damaged
            if (this.enemyProperties.type === EnemyTankType.STRONG) {
                if (this.life === 2) {
                    this.playAnimation([10, 11]);
                } else if (this.life === 1) {
                    this.playAnimation([12, 13]);
                }
            }
        }
    }

    dead(playerKey: string) {
        // Clean up timers
        if (this.turnTimer) {
            this.turnTimer.remove();
        }
        if (this.fireTimer) {
            this.fireTimer.remove();
        }

        this.explode();

        // Disable physics body
        if (this.body) {
            this.body.enable = false;
        }

        this.setActive(false);
        this.setVisible(false);

        // TODO: Update score manager
        // TODO: Play enemy boom sound
        console.log(`Enemy killed by ${playerKey}`);
    }

    shouldTurn() {
        const randomIndex = Math.floor(Math.random() * this.dirs.length);
        const direction = this.dirs[randomIndex];

        // TODO: Check if game is paused
        this.move(direction);
    }

    fire() {
        if (!this.active || !this.bulletGroup) return;

        // Find or create a bullet
        let bullet = this.bulletGroup.getChildren().find(
            (b) => !(b as EnemyBullet).active
        ) as EnemyBullet;

        if (!bullet) {
            bullet = new EnemyBullet(this.scene, 0, 0, 'bullet', {
                direction: this.direction,
                owner: 'enemy'
            });
            this.bulletGroup.add(bullet);
        }

        // Fire the bullet from tank position
        bullet.fire(this.x, this.y, {
            direction: this.direction,
            owner: 'enemy'
        });

        // TODO: Play fire sound
    }

    rebirth(x: number, y: number, properties: EnemyTankProperties) {
        this.enemyProperties = properties;
        this.setPosition(x, y);

        // Set animation and life based on tank type
        if (properties.type === EnemyTankType.NORMAL) {
            this.life = 1;
            this.playAnimation(properties.award ? [2, 3] : [0, 1]);
        } else if (properties.type === EnemyTankType.FAST) {
            this.life = 1;
            this.properties.speed = 200;
            this.playAnimation(properties.award ? [6, 7] : [4, 5]);
        } else if (properties.type === EnemyTankType.STRONG) {
            this.life = 3;
            this.playAnimation(properties.award ? [14, 15] : [8, 9]);
        }

        // Start invisible for birth animation
        this.setAlpha(0);

        // Create birth animation
        const bornSprite = this.scene.add.sprite(x, y, 'bore');
        bornSprite.setOrigin(0.5, 0.5);

        // Create born animation if not exists
        if (!this.scene.anims.exists('born')) {
            this.scene.anims.create({
                key: 'born',
                frames: this.scene.anims.generateFrameNumbers('bore', {
                    frames: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3]
                }),
                frameRate: 10,
                repeat: 0
            });
        }

        bornSprite.play('born');
        bornSprite.once('animationcomplete', () => {
            bornSprite.destroy();

            // Activate the tank
            this.setActive(true);
            this.setVisible(true);
            this.setAlpha(1);

            // Start AI
            this.shouldTurn();
            this.turnTimer = this.scene.time.addEvent({
                delay: 1300,
                callback: this.shouldTurn,
                callbackScope: this,
                loop: true
            });

            this.fireTimer = this.scene.time.addEvent({
                delay: 1700,
                callback: this.fire,
                callbackScope: this,
                loop: true
            });
        });
    }

    protected playAnimation(frames: number[]) {
        const animKey = `enemy_${frames[0]}_${frames[1]}`;

        if (!this.anims.exists(animKey)) {
            this.anims.create({
                key: animKey,
                frames: this.anims.generateFrameNumbers(this.texture.key, { frames }),
                frameRate: 10,
                repeat: -1
            });
        }

        this.play(animKey);
    }

    stopMove() {
        this.stop();
    }

    destroy(fromScene?: boolean) {
        // Clean up timers (only if they exist and scene is still active)
        if (this.turnTimer && this.scene && this.scene.time) {
            this.turnTimer.remove();
        }
        if (this.fireTimer && this.scene && this.scene.time) {
            this.fireTimer.remove();
        }

        super.destroy(fromScene);
    }
}