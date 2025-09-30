import Phaser from 'phaser';

export enum TankDirection {
    UP = 'up',
    DOWN = 'down',
    LEFT = 'left',
    RIGHT = 'right'
}

export interface TankProperties {
    speed: number;
    health?: number;
}

export class Tank extends Phaser.Physics.Arcade.Sprite {
    protected gameState: Phaser.Scene;
    protected properties: TankProperties;
    public direction: TankDirection;
    protected tileWidth: number = 16;
    protected tileHeight: number = 16;

    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        texture: string,
        properties: TankProperties
    ) {
        super(scene, x, y, texture);

        this.gameState = scene;
        this.properties = properties;
        this.direction = TankDirection.DOWN;

        // Add to scene
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Set origin to center
        this.setOrigin(0.5, 0.5);

        // Enable physics
        if (this.body) {
            const body = this.body as Phaser.Physics.Arcade.Body;
            body.setCollideWorldBounds(true);
            // Reduce collision box size (similar to original: 24x32 with offset 4,0)
            body.setSize(24, 32);
            body.setOffset(4, 0);
        }
    }

    move(direction: TankDirection) {
        if (!this.body) return;

        const body = this.body as Phaser.Physics.Arcade.Body;
        this.direction = direction;

        switch (direction) {
            case TankDirection.UP:
                body.setVelocity(0, -this.properties.speed);
                this.setAngle(0);
                body.setSize(24, 32);
                body.setOffset(4, 0);
                // Snap to grid on x-axis
                if (Math.round(this.y) % this.tileHeight !== 0) {
                    this.x = Phaser.Math.Snap.To(this.x, this.tileWidth);
                }
                break;

            case TankDirection.DOWN:
                body.setVelocity(0, this.properties.speed);
                this.setAngle(180);
                body.setSize(24, 32);
                body.setOffset(4, 0);
                if (Math.round(this.y) % this.tileHeight !== 0) {
                    this.x = Phaser.Math.Snap.To(this.x, this.tileWidth);
                }
                break;

            case TankDirection.LEFT:
                body.setVelocity(-this.properties.speed, 0);
                this.setAngle(-90);
                body.setSize(32, 24);
                body.setOffset(0, 4);
                // Snap to grid on y-axis
                if (Math.round(this.x) % this.tileWidth !== 0) {
                    this.y = Phaser.Math.Snap.To(this.y, this.tileHeight);
                }
                break;

            case TankDirection.RIGHT:
                body.setVelocity(this.properties.speed, 0);
                this.setAngle(90);
                body.setSize(32, 24);
                body.setOffset(0, 4);
                if (Math.round(this.x) % this.tileWidth !== 0) {
                    this.y = Phaser.Math.Snap.To(this.y, this.tileHeight);
                }
                break;
        }
    }

    stop() {
        if (this.body) {
            const body = this.body as Phaser.Physics.Arcade.Body;
            body.setVelocity(0, 0);
        }
    }

    explode() {
        const explodeSprite = this.scene.add.sprite(this.x, this.y, 'explode', 0);
        explodeSprite.setOrigin(0.5, 0.5);
        explodeSprite.setScale(2); // Make explosion bigger

        // Create explosion animation if not already exists
        if (!this.scene.anims.exists('boom')) {
            this.scene.anims.create({
                key: 'boom',
                frames: this.scene.anims.generateFrameNumbers('explode', { start: 0, end: 2 }),
                frameRate: 15,
                repeat: 0
            });
        }

        explodeSprite.play('boom');
        explodeSprite.once('animationcomplete', () => {
            explodeSprite.destroy();
        });
    }

    updateTank(
        brickGroup: Phaser.Physics.Arcade.Group,
        ironGroup: Phaser.Physics.Arcade.Group,
        watervGroup: Phaser.Physics.Arcade.Group,
        waterhGroup: Phaser.Physics.Arcade.Group
    ) {
        // Override in child classes for collision detection
    }
}