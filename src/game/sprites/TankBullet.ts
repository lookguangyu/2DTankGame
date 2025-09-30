import Phaser from 'phaser';
import { TankDirection } from './Tank';

export enum BulletType {
    PLAYER = 'player',
    ENEMY = 'enemy'
}

export interface BulletProperties {
    direction: TankDirection;
    owner?: string; // 'player1' or 'player2' or 'enemy'
}

export class TankBullet extends Phaser.Physics.Arcade.Sprite {
    protected gameState: Phaser.Scene;
    protected speed: number = 200;
    protected direction: TankDirection;
    public bulletType: BulletType;
    public canHitIron: boolean = false;
    public owner?: string;

    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        texture: string,
        bulletType: BulletType,
        properties: BulletProperties
    ) {
        super(scene, x, y, texture);

        this.gameState = scene;
        this.bulletType = bulletType;
        this.direction = properties.direction;
        this.owner = properties.owner;

        // Add to scene
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Set origin to center
        this.setOrigin(0.5, 0.5);

        // Enable physics
        if (this.body) {
            const body = this.body as Phaser.Physics.Arcade.Body;
            body.setCollideWorldBounds(true);
            body.onWorldBounds = true;
        }

        // Set to inactive initially
        this.setActive(false);
        this.setVisible(false);

        // Listen for world bounds collision
        this.scene.physics.world.on('worldbounds', this.onWorldBounds, this);
    }

    onWorldBounds(body: Phaser.Physics.Arcade.Body) {
        if (body.gameObject === this) {
            this.kill();
        }
    }

    fire(x: number, y: number, properties: BulletProperties) {
        this.direction = properties.direction;
        this.owner = properties.owner;

        // Reset position
        this.setPosition(x, y);
        this.setActive(true);
        this.setVisible(true);

        // Set velocity based on direction
        if (this.body) {
            const body = this.body as Phaser.Physics.Arcade.Body;

            switch (this.direction) {
                case TankDirection.UP:
                    this.setAngle(0);
                    body.setVelocity(0, -this.speed);
                    break;

                case TankDirection.DOWN:
                    this.setAngle(180);
                    body.setVelocity(0, this.speed);
                    break;

                case TankDirection.LEFT:
                    this.setAngle(270);
                    body.setVelocity(-this.speed, 0);
                    break;

                case TankDirection.RIGHT:
                    this.setAngle(90);
                    body.setVelocity(this.speed, 0);
                    break;
            }
        }
    }

    kill() {
        this.setActive(false);
        this.setVisible(false);

        if (this.body) {
            const body = this.body as Phaser.Physics.Arcade.Body;
            body.setVelocity(0, 0);
        }
    }

    hitBrick(brick: Phaser.Physics.Arcade.Sprite) {
        this.kill();
        brick.destroy();
        // TODO: Update map and play sound
    }

    hitIron(iron: Phaser.Physics.Arcade.Sprite) {
        this.kill();

        if (this.canHitIron) {
            iron.destroy();
            // TODO: Update map
        }

        // TODO: Play iron hit sound
    }

    hitNest(nest: Phaser.Physics.Arcade.Sprite) {
        this.kill();
        // TODO: Nest dead logic
    }

    destroy(fromScene?: boolean) {
        // Remove world bounds listener (only if scene is still active)
        if (this.scene && this.scene.physics && this.scene.physics.world) {
            this.scene.physics.world.off('worldbounds', this.onWorldBounds, this);
        }

        super.destroy(fromScene);
    }
}

export class PlayerBullet extends TankBullet {
    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        texture: string,
        properties: BulletProperties
    ) {
        super(scene, x, y, texture, BulletType.PLAYER, properties);
    }

    hitEnemy(enemy: Phaser.Physics.Arcade.Sprite) {
        this.kill();
        // Enemy will handle hit logic
        // enemy.hited(this.owner);
    }

    hitEnemyBullet(enemyBullet: TankBullet) {
        this.kill();
        enemyBullet.kill();
    }
}

export class EnemyBullet extends TankBullet {
    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        texture: string,
        properties: BulletProperties
    ) {
        super(scene, x, y, texture, BulletType.ENEMY, properties);
    }

    hitPlayer(player: Phaser.Physics.Arcade.Sprite) {
        this.kill();
        // Player will handle hit logic
        // player.hited();
    }
}