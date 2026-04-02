// Dummy VFX system (prevents crash)
class VFXLibrary {
  constructor(scene) {
    this.scene = scene;
  }

  play(effect, x, y) {
    console.log("VFX:", effect, x, y);
  }
}

function initiateGameOver(data) {
  alert("Game Over! Score: " + data.score);
  location.reload();
}

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    preload() {
        this.isGameOver = false;

        addEventListenersPhaser.bind(this)();

        for (const key in _CONFIG.imageLoader) {
            this.load.image(key, _CONFIG.imageLoader[key]);
        }

        for (const key in _CONFIG.soundsLoader) {
            this.load.audio(key, [_CONFIG.soundsLoader[key]]);
        }

        this.load.image("pauseButton", "https://aicade-ui-assets.s3.amazonaws.com/GameAssets/icons/pause.png");

        const fontName = 'pix';
        const fontBaseURL = "https://aicade-ui-assets.s3.amazonaws.com/GameAssets/fonts/";
        this.load.bitmapFont('pixelfont', fontBaseURL + fontName + '.png', fontBaseURL + fontName + '.xml');

        displayProgressLoader.call(this);
    }

    create() {
        this.score = 0;

        this.sounds = {};
        for (const key in _CONFIG.soundsLoader) {
            this.sounds[key] = this.sound.add(key, { loop: false, volume: 0.5 });
        }

        this.sounds.background.setVolume(0.1).setLoop(true).play();

        this.vfx = new VFXLibrary(this);

        this.add.image(0, 0, 'background').setOrigin(0, 0)
          .setDisplaySize(this.sys.game.config.width, this.sys.game.config.height);

        this.width = this.game.config.width;
        this.height = this.game.config.height;

        this.bg = this.add.sprite(0, 0, 'background').setOrigin(0, 0);
        this.bg.setScrollFactor(0);
        this.bg.displayHeight = this.height;
        this.bg.displayWidth = this.width;

        // Score UI
        this.scoreText = this.add.bitmapText(this.width / 2, 100, 'pixelfont', '0', 128).setOrigin(0.5);
        this.scoreText.setDepth(11);

        // Target
        this.spawnTarget();

        // Input
        this.input.keyboard.on('keydown-ESC', () => this.pauseGame());
        this.cursors = this.input.keyboard.createCursorKeys();
        this.input.keyboard.disableGlobalCapture();
    }

    spawnTarget() {
        if (this.target) {
            this.target.destroy();
        }

        let x = Phaser.Math.Between(100, this.width - 100);
        let y = Phaser.Math.Between(150, this.height - 100);

        this.target = this.add.image(x, y, 'target').setInteractive();
        this.target.setScale(0.5);

        this.target.on('pointerdown', () => {
            this.sounds.click.play();
            this.vfx.play("hit", x, y);
            this.updateScore(1);
            this.spawnTarget();
        });
    }

    update() {
        // Simple game loop (no continuous logic needed)
    }

    updateScore(points) {
        this.score += points;
        this.gamePoint = this.score;
        this.updateScoreText();
    }

    updateScoreText() {
        this.scoreText.setText(this.score);
    }

    gameOver() {
        this.sounds.background.stop();
        initiateGameOver.bind(this)({
            score: this.score
        });
    }

    pauseGame() {
        handlePauseGame.bind(this)();
    }
}

// Loader UI
function displayProgressLoader() {
    let width = 320;
    let height = 50;
    let x = (this.game.config.width / 2) - 160;
    let y = (this.game.config.height / 2) - 50;

    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(x, y, width, height);

    const loadingText = this.make.text({
        x: this.game.config.width / 2,
        y: this.game.config.height / 2 + 20,
        text: 'Loading...',
        style: {
            font: '20px monospace',
            fill: '#ffffff'
        }
    }).setOrigin(0.5);

    const progressBar = this.add.graphics();

    this.load.on('progress', (value) => {
        progressBar.clear();
        progressBar.fillStyle(0x364afe, 1);
        progressBar.fillRect(x, y, width * value, height);
    });

    this.load.on('complete', function () {
        progressBar.destroy();
        progressBox.destroy();
        loadingText.destroy();
    });
}

// Phaser config
const config = {
    type: Phaser.AUTO,
    width: _CONFIG.orientationSizes.landscape.width,
    height: _CONFIG.orientationSizes.landscape.height,
    scene: [GameScene],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        orientation: Phaser.Scale.Orientation.LANDSCAPE
    },
    pixelArt: true,
    physics: {
        default: "arcade",
        arcade: {
            gravity: { y: 0 },
            debug: false,
        },
    },
    deviceOrientation: ""
};