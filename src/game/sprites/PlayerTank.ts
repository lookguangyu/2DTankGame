import Phaser from 'phaser';
import { Tank, TankDirection, TankProperties } from './Tank';
import { PlayerBullet } from './TankBullet';

export interface PlayerTankProperties extends TankProperties {
    player: number; // 1 or 2
}

export class PlayerTank extends Tank {
    public life: number = 1;
    protected isHelmetted: boolean = false;
    protected shield?: Phaser.GameObjects.Sprite;
    protected cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    protected fireKey!: Phaser.Input.Keyboard.Key;
    protected playerNumber: number;
    public bulletGroup!: Phaser.GameObjects.Group;
    private maxBullets: number = 1; // Max bullets on screen at once

    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        texture: string,
        properties: PlayerTankProperties
    ) {
        super(scene, x, y, texture, properties);

        this.playerNumber = properties.player;

        // Setup keyboard controls
        this.setupControls();

        // Start with rebirth animation
        this.rebirth(x, y);
    }

    setupControls() {
        if (!this.scene.input.keyboard) return;

        // Player 1: Arrow keys + Space
        if (this.playerNumber === 1) {
            this.cursors = this.scene.input.keyboard.createCursorKeys();
            this.fireKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        }
        // Player 2: WASD + J
        else {
            this.cursors = this.scene.input.keyboard.addKeys({
                up: Phaser.Input.Keyboard.KeyCodes.W,
                down: Phaser.Input.Keyboard.KeyCodes.S,
                left: Phaser.Input.Keyboard.KeyCodes.A,
                right: Phaser.Input.Keyboard.KeyCodes.D
            }) as Phaser.Types.Input.Keyboard.CursorKeys;
            this.fireKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
        }

        this.fireKey.on('down', () => this.fire());
    }

    update() {
        if (!this.active) return;

        if (this.cursors.right?.isDown) {
            this.move(TankDirection.RIGHT);
        } else if (this.cursors.left?.isDown) {
            this.move(TankDirection.LEFT);
        } else if (this.cursors.up?.isDown) {
            this.move(TankDirection.UP);
        } else if (this.cursors.down?.isDown) {
            this.move(TankDirection.DOWN);
        } else {
            this.stop();
        }
    }

    fire() {
        if (!this.active || !this.bulletGroup) return;

        // Check how many bullets are already active
        const activeBullets = this.bulletGroup.getChildren().filter(
            (bullet) => (bullet as PlayerBullet).active
        );

        // Limit bullets based on life level
        const maxBullets = Math.min(this.life, 4);
        if (activeBullets.length >= maxBullets) return;

        // Find or create a bullet
        let bullet = this.bulletGroup.getChildren().find(
            (b) => !(b as PlayerBullet).active
        ) as PlayerBullet;

        if (!bullet) {
            bullet = new PlayerBullet(this.scene, 0, 0, 'bullet', {
                direction: this.direction,
                owner: `player${this.playerNumber}`
            });
            this.bulletGroup.add(bullet);
        }

        // Check if bullet can destroy iron walls (level 4)
        if (this.life >= 4) {
            bullet.canHitIron = true;
        } else {
            bullet.canHitIron = false;
        }

        // Fire the bullet from tank position
        bullet.fire(this.x, this.y, {
            direction: this.direction,
            owner: `player${this.playerNumber}`
        });

        // TODO: Play fire sound
    }

    hited() {
        if (!this.isHelmetted) {
            this.life--;
            if (this.life === 0) {
                this.dead();
            } else {
                this.changeAnim();
            }
        }
    }

    dead() {
        this.explode();
        // TODO: Play sound
        // TODO: Check if can respawn
        this.setActive(false);
        this.setVisible(false);
    }

    rebirth(x: number, y: number) {
        this.setPosition(x, y);
        this.setActive(true);
        this.setVisible(true);
        this.direction = TankDirection.UP;
        this.setAngle(0);
        this.life = 1;

        // Create animation
        this.changeAnim();

        // Get helmet (shield) protection on spawn
        this.getHelmet();
    }

    changeAnim() {
        // Create animations based on life level
        const animKey = `player${this.playerNumber}_life${this.life}`;

        if (!this.anims.exists(animKey)) {
            let frames: number[] = [];

            switch (this.life) {
                case 1:
                    frames = [0, 1];
                    break;
                case 2:
                    frames = [2, 3];
                    break;
                case 3:
                    frames = [4, 5];
                    break;
                case 4:
                    frames = [6, 7];
                    break;
            }

            this.anims.create({
                key: animKey,
                frames: this.anims.generateFrameNumbers(this.texture.key, { frames }),
                frameRate: 10,
                repeat: -1
            });
        }

        this.play(animKey);
    }

    getHelmet() {
        if (!this.isHelmetted) {
            this.isHelmetted = true;

            // Create shield sprite
            this.shield = this.scene.add.sprite(0, 0, 'shield', 0);
            this.shield.setOrigin(0.5, 0.5);

            // Create shield animation if not exists
            if (!this.scene.anims.exists('shield_anim')) {
                const shieldFrames = [];
                for (let i = 0; i < 30; i++) {
                    shieldFrames.push(i % 2); // Alternate between frames 0 and 1
                }

                this.scene.anims.create({
                    key: 'shield_anim',
                    frames: this.scene.anims.generateFrameNumbers('shield', { frames: shieldFrames }),
                    frameRate: 5,
                    repeat: 0
                });
            }

            this.shield.play('shield_anim');
            this.shield.once('animationcomplete', () => {
                this.isHelmetted = false;
                this.shield?.destroy();
            });

            // Make shield follow the tank
            this.scene.events.on('update', this.updateShieldPosition, this);
        } else if (this.shield) {
            // Restart the shield animation
            this.shield.play('shield_anim');
            this.shield.once('animationcomplete', () => {
                this.isHelmetted = false;
                this.shield?.destroy();
            });
        }
    }

    updateShieldPosition() {
        if (this.shield && this.isHelmetted) {
            this.shield.setPosition(this.x, this.y);
        }
    }

    getStar() {
        if (this.life < 4) {
            this.life++;
            this.changeAnim();
        }
    }

    destroy(fromScene?: boolean) {
        // Clean up shield
        if (this.shield) {
            this.shield.destroy();
        }

        // Remove shield position update listener (only if scene is still active)
        if (this.scene && this.scene.events) {
            this.scene.events.off('update', this.updateShieldPosition, this);
        }

        super.destroy(fromScene);
    }
}