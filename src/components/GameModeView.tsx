/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { 
  ArrowLeft, 
  Play, 
  RotateCcw, 
  Coins, 
  Lock, 
  Bolt, 
  Sliders, 
  ChevronRight, 
  ShieldAlert, 
  CloudRain, 
  Flame, 
  Sparkles,
  Award 
} from 'lucide-react';
import { audio } from '../utils/audio';
import { Car, GameSaveState } from '../types';

interface GameModeViewProps {
  onBackToPersonal: () => void;
}

const DEFAULT_SAVE: GameSaveState = {
  coins: 0,
  highScore: 0,
  cyberHighScore: 0,
  currentCarId: 'starter-car',
  levelsCompleted: 1, // mapping to levels
  upgrades: {
    speed: 1,
    handling: 1,
    boost: 1,
  },
  cars: {
    'starter-car': true,
    'sedan': false,
    'sports-sedan': false,
    'sports-coupe': false,
    'legendary-gtr': false,
  },
};

const CAR_TEMPLATES: Car[] = [
  {
    id: 'starter-car',
    name: 'starter-car',
    displayName: 'Wanderer Sedan',
    price: 0,
    unlocked: true,
    baseSpeed: 4.5,
    baseHandling: 5,
    description: 'A modest, fuel-efficient late-night tourer with steady acceleration.',
    spriteColor: '#0ea5e9', // Cyber blue
  },
  {
    id: 'sedan',
    name: 'sedan',
    displayName: 'Executive Commuter',
    price: 150,
    unlocked: false,
    baseSpeed: 6.0,
    baseHandling: 6,
    description: 'Upgraded executive package. Better stability and increased top speed.',
    spriteColor: '#10b981', // Emerald green
  },
  {
    id: 'sports-sedan',
    name: 'sports-sedan',
    displayName: 'AWD Turbo Charged',
    price: 450,
    unlocked: false,
    baseSpeed: 7.5,
    baseHandling: 8,
    description: 'Custom AWD traction with turbo spooling. Swift responsive handling.',
    spriteColor: '#f59e0b', // Hot amber
  },
  {
    id: 'sports-coupe',
    name: 'sports-coupe',
    displayName: 'Slices Cornering RX',
    price: 1100,
    unlocked: false,
    baseSpeed: 9.0,
    baseHandling: 10,
    description: 'Sleek structural design. Built to slide corners without losing velocity.',
    spriteColor: '#ec4899', // Pink rose
  },
  {
    id: 'legendary-gtr',
    name: 'legendary-gtr',
    displayName: 'Legendary Hero GTR-V8',
    price: 2500,
    unlocked: false,
    baseSpeed: 11.5,
    baseHandling: 12,
    description: 'The ultimate hero racer. Twin diagonal racing stripes, heavy downforce spoiler, and a screaming naturally aspirated sound.',
    spriteColor: '#f8fafc', // Platinum white
    isLegendary: true,
  },
];

export default function GameModeView({ onBackToPersonal }: GameModeViewProps) {
  const [saveState, setSaveState] = useState<GameSaveState>(DEFAULT_SAVE);
  const [gameActive, setGameActive] = useState(false);
  const [activeTab, setActiveTab] = useState<'garage' | 'level-select' | 'cyber-details' | 'game-rules'>('garage');
  const [activeGameId, setActiveGameId] = useState<'traffic' | 'cyber'>('traffic');
  const [selectedLevel, setSelectedLevel] = useState<number>(1.0); // 1.0, 1.5, 2.0, 2.5, 3.0, 3.5
  const [lastScore, setLastScore] = useState(0);
  const [lastCoinsEarned, setLastCoinsEarned] = useState(0);
  const [gameOverOverlay, setGameOverOverlay] = useState(false);
  const [wastedReason, setWastedReason] = useState('COLLISION');

  const phaserGameRef = useRef<Phaser.Game | null>(null);
  const gameContainerId = 'phaser-arcade-racer-container';

  // Load save from local storage
  useEffect(() => {
    const loc = localStorage.getItem('AR_RACER_SAVE');
    if (loc) {
      try {
        const parsed = JSON.parse(loc);
        // Deep validate fields
        setSaveState({
          coins: parsed.coins ?? 0,
          highScore: parsed.highScore ?? 0,
          cyberHighScore: parsed.cyberHighScore ?? 0,
          currentCarId: parsed.currentCarId ?? 'starter-car',
          levelsCompleted: parsed.levelsCompleted ?? 1,
          upgrades: parsed.upgrades ?? { speed: 1, handling: 1, boost: 1 },
          cars: parsed.cars ?? { 'starter-car': true }
        });
      } catch (e) {
        setSaveState(DEFAULT_SAVE);
      }
    }
  }, []);

  // Update save state & localstorage
  const saveUserData = (newState: GameSaveState) => {
    setSaveState(newState);
    localStorage.setItem('AR_RACER_SAVE', JSON.stringify(newState));
  };

  const handlePurchaseCar = (car: Car) => {
    if (saveState.coins >= car.price && !saveState.cars[car.id]) {
      audio.playFanfare();
      const updatedCars = { ...saveState.cars, [car.id]: true };
      const updatedState = {
        ...saveState,
        coins: saveState.coins - car.price,
        cars: updatedCars,
        currentCarId: car.id,
      };
      saveUserData(updatedState);
    } else if (saveState.cars[car.id]) {
      // Just select
      audio.playCoin();
      saveUserData({ ...saveState, currentCarId: car.id });
    }
  };

  const handleUpgrade = (type: 'speed' | 'handling' | 'boost') => {
    const currentLvl = saveState.upgrades[type];
    if (currentLvl >= 5) return; // Max level

    const cost = 100 * currentLvl;
    if (saveState.coins >= cost) {
      audio.playCoin();
      const updatedUpgrades = { ...saveState.upgrades, [type]: currentLvl + 1 };
      const updatedState = {
        ...saveState,
        coins: saveState.coins - cost,
        upgrades: updatedUpgrades,
      };
      saveUserData(updatedState);
    }
  };

  const startTheGame = () => {
    audio.playBoost();
    setGameActive(true);
    setGameOverOverlay(false);
  };

  // PHASER GAME LAUNCHER
  useEffect(() => {
    if (!gameActive) return;

    // Destroy prior instance if existing
    if (phaserGameRef.current) {
      phaserGameRef.current.destroy(true);
      phaserGameRef.current = null;
    }

    const levelDiff = selectedLevel;
    const carData = CAR_TEMPLATES.find(c => c.id === saveState.currentCarId) || CAR_TEMPLATES[0];
    const upg = saveState.upgrades;

    if (activeGameId === 'traffic') {
      audio.startEngine();
    } else {
      audio.startSiren();
    }

    // Dynamic stats mapping
    const speedStat = carData.baseSpeed + (upg.speed - 1) * 0.7;
    const steeringStat = carData.baseHandling + (upg.handling - 1) * 0.9;
    const boostMultiplier = 1.4 + (upg.boost - 1) * 0.15;

    const trafficDensityScale = levelDiff;
    const policePursuitActive = levelDiff >= 2.0;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: gameContainerId,
      width: 480,
      height: 640,
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
        },
      },
      scene: {
        create: function (this: Phaser.Scene) {
          this.cameras.main.setBackgroundColor('#09090b');

          if (activeGameId === 'traffic') {
            // === GAME 1: RETRO TRAFFIC RUNNER (OUTRUN ELITE) ===
            const state = {
              playerSpeed: speedStat,
              steeringSpeed: steeringStat,
              score: 0,
              coinsCollected: 0,
              roadOffset: 0,
              isNitroActive: false,
              nitroTicks: 0,
              nitroFuel: 100,
              levelDifficulty: levelDiff,
              playerHealth: 3,
              maxHealth: 3,
              isInvulnerable: false,
              invulnerableTicks: 0,
            };

            const roadGraphics = this.add.graphics();
            const drawRoadBase = () => {
              roadGraphics.clear();
              roadGraphics.fillStyle(0x18181b, 1);
              roadGraphics.fillRect(60, 0, 360, 640);

              roadGraphics.fillStyle(0x0a0a0a, 1);
              roadGraphics.fillRect(0, 0, 60, 640);
              roadGraphics.fillRect(420, 0, 60, 640);

              roadGraphics.lineStyle(2, 0xeab308, 0.7);
              roadGraphics.lineBetween(60, 0, 60, 640);
              roadGraphics.lineBetween(420, 0, 420, 640);
            };
            drawRoadBase();

            const laneLinesGroup = this.add.group();
            const lanesY = [-80, 0, 80, 160, 240, 320, 400, 480, 560, 640, 720];
            lanesY.forEach(y => {
              const graphic = this.add.graphics();
              graphic.fillStyle(0xffffff, 0.4);
              graphic.fillRect(180, y, 6, 40);
              graphic.fillRect(300, y, 6, 40);
              (graphic as any).targetY = y;
              laneLinesGroup.add(graphic);
            });

            const rainDrops: Phaser.GameObjects.Graphics[] = [];
            for (let i = 0; i < 40; i++) {
              const rainG = this.add.graphics();
              rainG.lineStyle(1.5, 0xeff6ff, 0.25);
              rainG.lineBetween(0, 0, 2, 25);
              rainG.x = Phaser.Math.Between(0, 480);
              rainG.y = Phaser.Math.Between(-200, 640);
              (rainG as any).fallSpeed = Phaser.Math.Between(15, 28);
              rainDrops.push(rainG);
            }

            const particlesGroup = this.add.group();
            const makeExplosion = (x: number, y: number, color: number = 0xef4444) => {
              for (let i = 0; i < 18; i++) {
                const p = this.add.graphics();
                p.fillStyle(color, 1);
                p.fillCircle(0, 0, Phaser.Math.Between(2, 4));
                this.physics.add.existing(p);
                const pBody = p.body as Phaser.Physics.Arcade.Body;
                const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
                const speed = Phaser.Math.FloatBetween(80, 250);
                pBody.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
                p.x = x;
                p.y = y;
                (p as any).alphaDecay = Phaser.Math.FloatBetween(0.02, 0.05);
                particlesGroup.add(p);
              }
            };

            const playerGraphics = this.add.graphics();
            const drawPlayerCar = (g: Phaser.GameObjects.Graphics) => {
              const bodyColor = parseInt(carData.spriteColor.replace('#', '0x'));
              g.fillStyle(bodyColor, 1);
              g.fillRoundedRect(-16, -28, 32, 56, 6);
              
              g.fillStyle(0x111827, 0.8);
              g.fillRect(-12, -14, 24, 15);
              
              g.fillStyle(0xffffff, 0.95);
              g.fillRect(-12, -26, 4, 3);
              g.fillRect(8, -26, 4, 3);

              g.fillStyle(0xef4444, 0.95);
              g.fillRect(-12, 24, 5, 2);
              g.fillRect(7, 24, 5, 2);

              if (carData.id === 'sports-coupe' || carData.id === 'legendary-gtr') {
                g.fillStyle(0x18181b, 1);
                g.fillRect(-18, 22, 36, 4);
                g.fillRect(-18, 18, 2, 5);
                g.fillRect(16, 18, 2, 5);
              }

              if (carData.isLegendary) {
                g.lineStyle(2.5, 0x1d4ed8, 0.8);
                g.lineBetween(-6, -26, -6, 22);
                g.lineBetween(6, -26, 6, 22);
              }
            };

            drawPlayerCar(playerGraphics);
            const player = this.physics.add.existing(playerGraphics) as any;
            player.body.setCollideWorldBounds(true);
            player.x = 240;
            player.y = 520;
            player.body.setSize(30, 52);
            player.body.setOffset(-15, -26);

            audio.setEngineSpeed(0.1);

            const cursors = this.input.keyboard!.createCursorKeys();
            const keyA = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A);
            const keyD = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D);
            const keyW = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W);
            const keyS = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S);
            const keySpace = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

            const trafficGroup = this.physics.add.group();
            const spawnTraffic = () => {
              const lanesX = [120, 240, 360];
              const chosenX = Phaser.Math.RND.pick(lanesX);

              let spacingClear = true;
              trafficGroup.getChildren().forEach((existing: any) => {
                if (Math.abs(existing.x - chosenX) < 10 && existing.y < 130) {
                  spacingClear = false;
                }
              });

              if (!spacingClear) return;

              const tCar = this.add.graphics();
              const colors = [0xd1d5db, 0x9ca3af, 0xe11d48, 0x2563eb, 0x16a34a, 0x4f46e5, 0xd97706];
              const randomColor = Phaser.Math.RND.pick(colors);

              const roll = Phaser.Math.Between(1, 100);
              let vehicleType = 'sedan';
              if (roll > 85) vehicleType = 'truck';
              else if (roll > 65) vehicleType = 'swerver';
              else if (roll > 55) vehicleType = 'coin-van';

              (tCar as any).vehicleType = vehicleType;

              // Assign position coordinates before enabling physics
              tCar.x = chosenX;
              tCar.y = vehicleType === 'truck' ? -100 : -80;

              if (vehicleType === 'truck') {
                tCar.fillStyle(0xeab308, 1);
                tCar.fillRoundedRect(-16, -45, 32, 90, 5);
                tCar.fillStyle(0x3f3f46, 1);
                tCar.fillRect(-14, -25, 28, 65);
                tCar.fillStyle(0xd4d4d8, 1);
                tCar.fillRect(-12, -20, 24, 55);
                tCar.fillStyle(0xfef08a, 0.9);
                tCar.fillRect(-14, -43, 4, 3);
                tCar.fillRect(10, -43, 4, 3);
              } else if (vehicleType === 'swerver') {
                tCar.fillStyle(0x9333ea, 1);
                tCar.fillRoundedRect(-14, -25, 28, 50, 4);
                tCar.fillStyle(0x111827, 0.7);
                tCar.fillRect(-10, -11, 20, 11);
                tCar.fillStyle(0xfef08a, 0.9);
                tCar.fillRect(-9, -23, 3, 2);
                tCar.fillRect(6, -23, 3, 2);

                (tCar as any).isSwerveTriggered = false;
                (tCar as any).swerveCooldown = 0;
                (tCar as any).originalLaneX = chosenX;
              } else if (vehicleType === 'coin-van') {
                tCar.fillStyle(0x06b6d4, 1);
                tCar.fillRoundedRect(-15, -28, 30, 56, 4);
                tCar.fillStyle(0xfacc15, 1);
                tCar.fillRect(-6, -10, 12, 10);
                tCar.fillStyle(0xffffff, 0.95);
                tCar.fillRect(-11, -25, 3, 2);
                tCar.fillRect(8, -25, 3, 2);
                (tCar as any).coinDropTimer = 0;
              } else {
                tCar.fillStyle(randomColor, 1);
                tCar.fillRoundedRect(-14, -25, 28, 50, 4);
                tCar.fillStyle(0x111827, 0.7);
                tCar.fillRect(-10, -11, 20, 11);
                tCar.fillStyle(0xfef08a, 0.85);
                tCar.fillRect(-10, -23, 3, 2);
                tCar.fillRect(7, -23, 3, 2);
              }

              // Add to the physics group so that coordinates initialize correctly
              trafficGroup.add(tCar);
              const trBody = tCar.body as Phaser.Physics.Arcade.Body;

              if (vehicleType === 'truck') {
                (tCar as any).selfSpeed = 2.0 + state.levelDifficulty * 0.3;
                trBody.setSize(32, 85);
                trBody.setOffset(-16, -45);
              } else if (vehicleType === 'swerver') {
                (tCar as any).selfSpeed = 3.8 + state.levelDifficulty * 0.4;
                trBody.setSize(26, 46);
                trBody.setOffset(-13, -23);
              } else if (vehicleType === 'coin-van') {
                (tCar as any).selfSpeed = 3.0 + state.levelDifficulty * 0.35;
                trBody.setSize(30, 52);
                trBody.setOffset(-15, -28);
              } else {
                (tCar as any).selfSpeed = 3.3 + state.levelDifficulty * 0.38;
                trBody.setSize(26, 46);
                trBody.setOffset(-13, -23);
              }

              const initialYVelocity = Math.max(1.8, 8.5 - (tCar as any).selfSpeed);
              trBody.setVelocityY(initialYVelocity * 60);
            };

            const coinsGroup = this.physics.add.group();
            const spawnCoin = () => {
              const lanesX = [120, 240, 360];
              const chosenX = Phaser.Math.RND.pick(lanesX);

              const coinG = this.add.graphics();
              coinG.x = chosenX;
              coinG.y = -40;

              coinG.fillStyle(0xeab308, 1);
              coinG.fillCircle(0, 0, 8);
              coinG.lineStyle(1.5, 0xfef08a, 1);
              coinG.strokeCircle(0, 0, 6);

              // Add to group with pre-assigned coordinate values
              coinsGroup.add(coinG);
              const cBody = coinG.body as Phaser.Physics.Arcade.Body;
              cBody.setSize(16, 16);
              cBody.setOffset(-8, -8);
              cBody.setVelocityY(480);
            };

            const powerupsGroup = this.physics.add.group();
            const spawnPowerup = () => {
              const lanesX = [120, 240, 360];
              const chosenX = Phaser.Math.RND.pick(lanesX);

              const isWrench = Phaser.Math.Between(1, 2) === 1;
              const powG = this.add.graphics();
              powG.x = chosenX;
              powG.y = -40;

              if (isWrench) {
                powG.fillStyle(0x10b981, 1);
                powG.fillCircle(0, 0, 10);
                powG.fillStyle(0xffffff, 1);
                powG.fillRect(-2, -6, 4, 12);
                powG.fillRect(-6, -2, 12, 4);
                (powG as any).powerupType = 'shield';
              } else {
                powG.fillStyle(0x3b82f6, 1);
                powG.fillCircle(0, 0, 10);
                powG.fillStyle(0xfacc15, 1);
                powG.fillRect(-4, -6, 8, 4);
                powG.fillRect(-2, -2, 4, 8);
                (powG as any).powerupType = 'nitro';
              }

              // Add to group with pre-assigned coordinate values
              powerupsGroup.add(powG);
              const pBody = powG.body as Phaser.Physics.Arcade.Body;
              pBody.setSize(20, 20);
              pBody.setOffset(-10, -10);
              pBody.setVelocityY(480);
            };

            const policeGroup = this.physics.add.group();
            const spawnPolice = () => {
              if (!policePursuitActive) return;

              audio.startSiren();

              const pCar = this.add.graphics();
              pCar.x = Phaser.Math.RND.pick([120, 240, 360]);
              pCar.y = -100;

              pCar.fillStyle(0x171717, 1);
              pCar.fillRoundedRect(-15, -27, 30, 54, 5);
              pCar.fillStyle(0xf5f5f5, 1);
              pCar.fillRect(-15, -10, 30, 18);
              pCar.fillStyle(0x111827, 0.85);
              pCar.fillRect(-11, -12, 22, 12);

              pCar.fillStyle(0x3b82f6, 1);
              pCar.fillRect(-8, -2, 7, 3);
              pCar.fillStyle(0xef4444, 1);
              pCar.fillRect(1, -2, 7, 3);

              // Add to group with pre-assigned coordinate values
              policeGroup.add(pCar);
              const pBody = pCar.body as Phaser.Physics.Arcade.Body;
              pBody.setSize(27, 48);
              pBody.setOffset(-14, -24);

              (pCar as any).selfSpeed = 1.2;
              const relativeSpeed = Math.max(2.2, 8.5 - (pCar as any).selfSpeed);
              pBody.setVelocityY(relativeSpeed * 60);
            };

            const baseCommuterSpawns = 1300 / (0.8 + trafficDensityScale * 0.45);
            this.time.addEvent({
              delay: baseCommuterSpawns,
              callback: spawnTraffic,
              callbackScope: this,
              loop: true
            });

            this.time.addEvent({
              delay: 1500,
              callback: spawnCoin,
              callbackScope: this,
              loop: true
            });

            this.time.addEvent({
              delay: 4500,
              callback: spawnPowerup,
              callbackScope: this,
              loop: true
            });

            this.time.addEvent({
              delay: 6000 + Phaser.Math.Between(1500, 3500),
              callback: spawnPolice,
              callbackScope: this,
              loop: true
            });

            const handleCollision = (playerObj: any, obstacleObj: any) => {
              if (state.isInvulnerable) return;

              state.playerHealth--;
              audio.playCrash();

              makeExplosion(obstacleObj.x, obstacleObj.y, 0xf97316);
              obstacleObj.destroy();

              if (state.playerHealth <= 0) {
                audio.stopEngine();
                audio.stopSiren();

                const payout = state.coinsCollected;
                setLastScore(Math.floor(state.score));
                setLastCoinsEarned(payout);
                
                const isPoliceWasted = policeGroup.contains(obstacleObj);
                setWastedReason(isPoliceWasted ? 'BUSTED BY HIGHWAY PATROL' : 'COLLIDED WITH STREET TRAFFIC');

                const finalCoins = saveState.coins + payout;
                const absoluteHighScore = Math.max(saveState.highScore, Math.floor(state.score));

                saveUserData({
                  ...saveState,
                  coins: finalCoins,
                  highScore: absoluteHighScore,
                });

                setGameOverOverlay(true);
                setGameActive(false);

                if (phaserGameRef.current) {
                  phaserGameRef.current.destroy(true);
                  phaserGameRef.current = null;
                }
              } else {
                state.isInvulnerable = true;
                state.invulnerableTicks = 120;
              }
            };

            const handleCollectCoin = (obj1: any, coinObj: any) => {
              audio.playCoin();
              state.coinsCollected += Math.round(10 * state.levelDifficulty);
              coinObj.destroy();
            };

            const handleCollectPowerup = (obj1: any, powObj: any) => {
              audio.playFanfare();
              const type = (powObj as any).powerupType;
              if (type === 'shield') {
                state.playerHealth = Math.min(state.maxHealth, state.playerHealth + 1);
              } else {
                state.nitroFuel = Math.min(100, state.nitroFuel + 45);
              }
              powObj.destroy();
            };

            this.physics.add.overlap(player, trafficGroup, handleCollision, undefined, this);
            this.physics.add.overlap(player, policeGroup, handleCollision, undefined, this);
            this.physics.add.overlap(player, coinsGroup, handleCollectCoin, undefined, this);
            this.physics.add.overlap(player, powerupsGroup, handleCollectPowerup, undefined, this);

            const scoreText = this.add.text(12, 12, 'SCORE: 0 M', { 
              fontSize: '11px', 
              fontFamily: 'monospace', 
              stroke: '#000000', 
              strokeThickness: 3,
              color: '#ffffff'
            });
            const coinsText = this.add.text(12, 28, 'BAL: $0', { 
              fontSize: '11px', 
              fontFamily: 'monospace', 
              stroke: '#000000', 
              strokeThickness: 3, 
              color: '#fbbf24' 
            });
            const speedText = this.add.text(12, 44, 'SPEED: 0 MPH', { 
              fontSize: '11px', 
              fontFamily: 'monospace', 
              stroke: '#000000', 
              strokeThickness: 3, 
              color: '#38bdf8' 
            });
            const healthText = this.add.text(280, 12, 'CHASSIS HEALTH: ❤️❤️❤️', {
              fontSize: '10px',
              fontFamily: 'monospace',
              stroke: '#000000',
              strokeThickness: 3,
              color: '#4ade80'
            });
            const fuelText = this.add.text(280, 28, 'NITRO REFUELED: 100%', { 
              fontSize: '10px', 
              fontFamily: 'monospace', 
              stroke: '#000000', 
              strokeThickness: 2, 
              color: '#34d399' 
            });

            const blurGraphics = this.add.graphics();

            (this as any).update = function () {
              particlesGroup.getChildren().forEach((p: any) => {
                p.alpha -= p.alphaDecay;
                if (p.alpha <= 0) {
                  p.destroy();
                }
              });

              const activePlayerSpeed = state.isNitroActive 
                ? state.playerSpeed * boostMultiplier 
                : state.playerSpeed;

              const humRatio = activePlayerSpeed / 18;
              audio.setEngineSpeed(humRatio);

              state.score += activePlayerSpeed * 0.05 * (state.isNitroActive ? 2 : 1);
              scoreText.setText('CRUISING DISTANCE: ' + Math.floor(state.score) + ' M');
              coinsText.setText('COINS HARVESTED: ' + state.coinsCollected);
              
              const currentMph = Math.round(activePlayerSpeed * 13) + (state.isNitroActive ? 80 : 0);
              speedText.setText('CURRENT VELOCITY: ' + currentMph + ' MPH');
              
              let hpString = '';
              for (let h = 0; h < state.maxHealth; h++) {
                hpString += (h < state.playerHealth) ? '❤️' : '🖤';
              }
              healthText.setText('SHIELD HP: ' + hpString);
              if (state.playerHealth === 1) {
                healthText.setColor('#ef4444');
              } else if (state.playerHealth === 2) {
                healthText.setColor('#fbbf24');
              } else {
                healthText.setColor('#4ade80');
              }

              fuelText.setText('NITRO LEVEL: ' + Math.floor(state.nitroFuel) + '%');

              laneLinesGroup.getChildren().forEach((line: any) => {
                line.targetY += activePlayerSpeed;
                if (line.targetY > 640) {
                  line.targetY = -80;
                }
                line.y = line.targetY;
              });

              rainDrops.forEach((drop: any) => {
                drop.y += drop.fallSpeed + activePlayerSpeed * 0.55;
                if (drop.y > 640) {
                  drop.y = -40;
                  drop.x = Phaser.Math.Between(0, 480);
                }
              });

              blurGraphics.clear();
              if (state.isNitroActive) {
                blurGraphics.lineStyle(1.5, 0x60a5fa, 0.45);
                for (let j = 0; j < 8; j++) {
                  const strikeX = 60 + Phaser.Math.Between(0, 360);
                  const startY = Phaser.Math.Between(-100, 300);
                  blurGraphics.lineBetween(strikeX, startY, strikeX, startY + 130);
                }
              }

              if (state.isInvulnerable) {
                state.invulnerableTicks--;
                player.alpha = (state.invulnerableTicks % 12 < 6) ? 0.3 : 0.85;
                if (state.invulnerableTicks <= 0) {
                  state.isInvulnerable = false;
                  player.alpha = 1.0;
                }
              }

              let steerX = 0;
              if (cursors.left.isDown || keyA.isDown) {
                steerX = -1;
              } else if (cursors.right.isDown || keyD.isDown) {
                steerX = 1;
              }

              let steerY = 0;
              if (cursors.up.isDown || keyW.isDown) {
                steerY = -0.55;
              } else if (cursors.down.isDown || keyS.isDown) {
                steerY = 0.55;
              }

              const pointer = this.input.activePointer;
              if (pointer.isDown) {
                const diffX = pointer.x - player.x;
                if (Math.abs(diffX) > 10) {
                  steerX = diffX > 0 ? 1 : -1;
                }
                if (pointer.y < 200 && state.nitroFuel > 10) {
                  if (!state.isNitroActive) audio.playBoost();
                  state.isNitroActive = true;
                }
              }

              player.body.setVelocityX(steerX * state.steeringSpeed * 32);
              player.body.setVelocityY(steerY * state.steeringSpeed * 15);

              if (keySpace.isDown && state.nitroFuel > 15) {
                if (!state.isNitroActive) {
                  audio.playBoost();
                }
                state.isNitroActive = true;
              }

              if (state.isNitroActive) {
                state.nitroFuel -= 0.85;
                if (state.nitroFuel <= 0) {
                  state.nitroFuel = 0;
                  state.isNitroActive = false;
                }
              } else {
                if (state.nitroFuel < 100) {
                  state.nitroFuel += 0.18;
                }
              }

              trafficGroup.getChildren().forEach((t: any) => {
                if (t.y > 680) {
                  t.destroy();
                  return;
                }

                const trBody = t.body as Phaser.Physics.Arcade.Body;
                if (trBody) {
                  const sSpeed = (t as any).selfSpeed || 3.3;
                  const relativeSpeed = Math.max(1.8, activePlayerSpeed - sSpeed);
                  trBody.setVelocityY(relativeSpeed * 60);
                }

                if (t.vehicleType === 'swerver' && !(t as any).isSwerveTriggered) {
                  const yDist = player.y - t.y;
                  if (yDist > 40 && yDist < 250) {
                    const xDist = player.x - t.x;
                    if (Math.abs(xDist) > 40 && Math.abs(xDist) < 160) {
                      (t as any).isSwerveTriggered = true;
                      (t as any).swerveTargetX = player.x;
                      (t as any).swerveVelocityX = (xDist > 0) ? 2.5 : -2.5;
                    }
                  }
                }

                if (t.vehicleType === 'swerver' && (t as any).isSwerveTriggered) {
                  const trBodyObj = t.body as Phaser.Physics.Arcade.Body;
                  if (trBodyObj) {
                    trBodyObj.setVelocityX((t as any).swerveVelocityX * 60);
                    // Prevent swerving outside of valid roads
                    if (t.x <= 100 && (t as any).swerveVelocityX < 0) {
                      trBodyObj.setVelocityX(0);
                    } else if (t.x >= 380 && (t as any).swerveVelocityX > 0) {
                      trBodyObj.setVelocityX(0);
                    }
                  }

                  t.blinkTicks = (t.blinkTicks || 0) + 1;
                  if (t.blinkTicks % 16 < 8) {
                    const indicatorOffset = (t as any).swerveVelocityX > 0 ? 12 : -12;
                    t.fillStyle(0xf97316, 1);
                    t.fillCircle(indicatorOffset, -23, 3);
                  }
                } else if (t.vehicleType === 'swerver') {
                  const trBodyObj = t.body as Phaser.Physics.Arcade.Body;
                  if (trBodyObj) {
                    trBodyObj.setVelocityX(0);
                  }
                }

                if (t.vehicleType === 'coin-van') {
                  t.coinDropTimer++;
                  if (t.coinDropTimer > 45) {
                    t.coinDropTimer = 0;
                    const trailCoin = this.add.graphics();
                    trailCoin.x = t.x;
                    trailCoin.y = t.y + 35;

                    trailCoin.fillStyle(0xeab308, 1);
                    trailCoin.fillCircle(0, 0, 7);
                    trailCoin.lineStyle(1.5, 0xfef08a, 1);
                    trailCoin.strokeCircle(0, 0, 5);

                    this.physics.add.existing(trailCoin);
                    const tcBody = trailCoin.body as Phaser.Physics.Arcade.Body;
                    tcBody.setSize(14, 14);
                    tcBody.setOffset(-7, -7);
                    tcBody.setVelocityY(activePlayerSpeed * 60);

                    coinsGroup.add(trailCoin);
                  }
                }
              });

              policeGroup.getChildren().forEach((p: any) => {
                if (p.y > 640) {
                  p.destroy();
                  audio.stopSiren();
                  return;
                }

                const pBody = p.body as Phaser.Physics.Arcade.Body;
                if (pBody) {
                  const sSpeed = (p as any).selfSpeed || 1.2;
                  const relativeSpeed = Math.max(2.2, activePlayerSpeed - sSpeed);
                  pBody.setVelocityY(relativeSpeed * 60);

                  if (p.y < player.y && p.y > 50) {
                    const sideDiff = player.x - p.x;
                    if (Math.abs(sideDiff) > 8) {
                      pBody.setVelocityX(sideDiff > 0 ? 100 : -100);
                    } else {
                      pBody.setVelocityX(0);
                    }
                  } else {
                    pBody.setVelocityX(0);
                  }
                }
              });

              coinsGroup.getChildren().forEach((c: any) => {
                if (c.y > 680) {
                  c.destroy();
                  return;
                }
                const cBody = c.body as Phaser.Physics.Arcade.Body;
                if (cBody) {
                  cBody.setVelocityY(activePlayerSpeed * 60);
                }
              });

              powerupsGroup.getChildren().forEach((pw: any) => {
                if (pw.y > 680) {
                  pw.destroy();
                  return;
                }
                const pBody = pw.body as Phaser.Physics.Arcade.Body;
                if (pBody) {
                  pBody.setVelocityY(activePlayerSpeed * 60);
                }
              });
            };
          } else {
            // === GAME 2: CYBER GRID BYPASS (NEW HACK SECTOR) ===
            const state = {
              score: 0,
              bypassPercent: 0,
              coinsCollected: 0,
              systemShields: 3,
              isInvulnerable: false,
              invulnerableTicks: 0,
              securityFactor: levelDiff,
            };

            const hackerLinesGroup = this.add.group();
            const gridLinesCount = 10;
            for (let i = 0; i < gridLinesCount; i++) {
              const line = this.add.graphics();
              line.lineStyle(1, 0x06b6d4, 0.15);
              line.lineBetween(0, 0, 480, 0);
              (line as any).targetY = i * 70;
              line.y = (line as any).targetY;
              hackerLinesGroup.add(line);
            }

            const matrixCodeGroup = this.add.group();
            for (let i = 0; i < 25; i++) {
              const textNode = this.add.text(
                Phaser.Math.Between(10, 470), 
                Phaser.Math.Between(-100, 640), 
                Phaser.Math.RND.pick(['0xAF', '7E', '00', '1', '0', 'DATA_X', 'BYPASS_OK']), 
                { fontSize: '9px', fontFamily: 'monospace', color: '#10b981' }
              );
              textNode.setAlpha(Phaser.Math.FloatBetween(0.15, 0.45));
              (textNode as any).fallSpeed = Phaser.Math.Between(2, 6);
              matrixCodeGroup.add(textNode);
            }

            const glitchGroup = this.add.group();
            const makeGlitchSpark = (x: number, y: number, color: number = 0x06b6d4) => {
              for (let i = 0; i < 15; i++) {
                const g = this.add.graphics();
                g.fillStyle(color, 0.82);
                g.fillRect(-4, -4, 8, 8);
                this.physics.add.existing(g);
                const gBody = g.body as Phaser.Physics.Arcade.Body;
                gBody.setVelocity(Phaser.Math.Between(-150, 150), Phaser.Math.Between(-150, 150));
                g.x = x;
                g.y = y;
                (g as any).alphaDecay = 0.04;
                glitchGroup.add(g);
              }
            };

            const playerGraphics = this.add.graphics();
            const drawCyberNode = (g: Phaser.GameObjects.Graphics) => {
              g.clear();
              g.lineStyle(2, 0x22d3ee, 0.65);
              g.strokeRect(-12, -12, 24, 24);
              g.fillStyle(0x06b6d4, 1);
              g.fillRect(-6, -6, 12, 12);
              g.fillStyle(0xffffff, 1);
              g.fillCircle(0, 0, 3);
            };
            drawCyberNode(playerGraphics);

            const player = this.physics.add.existing(playerGraphics) as any;
            player.body.setCollideWorldBounds(true);
            player.x = 240;
            player.y = 480;
            player.body.setSize(24, 24);
            player.body.setOffset(-12, -12);

            const cursors = this.input.keyboard!.createCursorKeys();
            const keyA = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A);
            const keyD = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D);
            const keyW = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W);
            const keyS = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S);

            const cleanKeysField = this.physics.add.group();
            const spawnEncryptionKey = () => {
              const g = this.add.graphics();
              g.x = Phaser.Math.Between(40, 440);
              g.y = -40;

              g.fillStyle(0x10b981, 1);
              g.fillRect(-8, -8, 16, 16);
              g.lineStyle(1.5, 0xffffff, 0.9);
              g.strokeRect(-6, -6, 12, 12);

              // Add to physics group first
              cleanKeysField.add(g);
              const b = g.body as Phaser.Physics.Arcade.Body;
              b.setSize(16, 16);
              b.setOffset(-8, -8);
              b.setVelocityY(130 + Phaser.Math.Between(0, 60));
            };

            const firewallsField = this.physics.add.group();
            const spawnFirewallHazard = () => {
              const g = this.add.graphics();
              g.x = Phaser.Math.Between(40, 440);
              g.y = -50;

              g.fillStyle(0xef4444, 1);
              g.fillRect(-14, -14, 28, 28);
              g.lineStyle(2, 0xfecaca, 1);
              g.strokeRect(-12, -12, 24, 24);

              // Add to physics group first
              firewallsField.add(g);
              const b = g.body as Phaser.Physics.Arcade.Body;
              b.setSize(24, 24);
              b.setOffset(-12, -12);
              b.setVelocityY((160 + state.securityFactor * 45) + Phaser.Math.Between(-30, 40));
            };

            const scannersGroup = this.physics.add.group();
            const spawnScannerLaser = () => {
              const scanY = Phaser.Math.Between(150, 400);
              const laserLine = this.add.graphics();
              
              laserLine.lineStyle(2, 0xeab308, 0.9);
              laserLine.lineBetween(0, 0, 480, 0);
              laserLine.x = 0;
              laserLine.y = scanY;

              // Add to physics group first
              scannersGroup.add(laserLine);
              const b = laserLine.body as Phaser.Physics.Arcade.Body;
              b.setSize(480, 42);
              b.setOffset(0, -21);

              (laserLine as any).isDangerous = false;
              (laserLine as any).lifetime = 0;
              (laserLine as any).soundTrigger = false;

              this.time.delayedCall(400, () => {
                if (!this.sys.isActive()) return;
                audio.playBoost();
                laserLine.clear();
                laserLine.lineStyle(4, 0xef4444, 1);
                laserLine.lineBetween(0, 0, 480, 0);
                (laserLine as any).isDangerous = true;
              }, [], this);

              this.time.delayedCall(1600, () => {
                laserLine.destroy();
              }, [], this);
            };

            this.time.addEvent({
              delay: 950,
              callback: spawnEncryptionKey,
              callbackScope: this,
              loop: true
            });

            this.time.addEvent({
              delay: 1100,
              callback: spawnFirewallHazard,
              callbackScope: this,
              loop: true
            });

            this.time.addEvent({
              delay: 3200,
              callback: spawnScannerLaser,
              callbackScope: this,
              loop: true
            });

            const handleBreachSecurity = (obj1: any, hazard: any) => {
              if (scannersGroup.contains(hazard) && !(hazard as any).isDangerous) return;
              if (state.isInvulnerable) return;

              state.systemShields--;
              audio.playCrash();

              makeGlitchSpark(hazard.x || player.x, hazard.y || player.y, 0xef4444);

              if (hazard && !scannersGroup.contains(hazard)) {
                hazard.destroy();
              }

              if (state.systemShields <= 0) {
                audio.stopSiren();
                
                setLastScore(Math.floor(state.score));
                setLastCoinsEarned(state.coinsCollected);
                setWastedReason('SYSTEM SECURITY CORRUPTED • SHELL BREACHED');

                const finalCoins = saveState.coins + state.coinsCollected;
                const absoluteCyberHighScore = Math.max(saveState.cyberHighScore || 0, Math.floor(state.score));

                saveUserData({
                  ...saveState,
                  coins: finalCoins,
                  cyberHighScore: absoluteCyberHighScore,
                });

                setGameOverOverlay(true);
                setGameActive(false);

                if (phaserGameRef.current) {
                  phaserGameRef.current.destroy(true);
                  phaserGameRef.current = null;
                }
              } else {
                state.isInvulnerable = true;
                state.invulnerableTicks = 100;
              }
            };

            const handleHarvestData = (obj1: any, dataObj: any) => {
              audio.playCoin();
              dataObj.destroy();

              state.bypassPercent += 5;
              state.score += 25 * state.securityFactor;
              
              if (state.bypassPercent >= 100) {
                audio.playFanfare();
                state.bypassPercent = 0;
                state.coinsCollected += Math.round(150 * state.securityFactor);
                state.securityFactor += 0.3;

                const decryptedTitle = this.add.text(120, 240, 'DATABASE BYPASSED!\n+$' + Math.round(150 * (state.securityFactor - 0.3)), {
                  fontSize: '20px',
                  fontFamily: 'monospace',
                  color: '#10b981',
                  stroke: '#000000',
                  strokeThickness: 5,
                  align: 'center',
                });
                this.time.delayedCall(1600, () => decryptedTitle.destroy());
              }
            };

            this.physics.add.overlap(player, firewallsField, handleBreachSecurity, undefined, this);
            this.physics.add.overlap(player, scannersGroup, handleBreachSecurity, undefined, this);
            this.physics.add.overlap(player, cleanKeysField, handleHarvestData, undefined, this);

            const hackHUD = this.add.text(12, 12, 'BYPASS SEC_GRID SUCCESS: 0%', {
              fontFamily: 'monospace', fontSize: '11px', stroke: '#000000', strokeThickness: 3, color: '#22d3ee'
            });
            const shieldsHUD = this.add.text(12, 28, 'FIREWALL LAYERS: 🛡️🛡️🛡️', {
              fontFamily: 'monospace', fontSize: '11px', stroke: '#000000', strokeThickness: 3, color: '#4ade80'
            });
            const coinsHUD = this.add.text(12, 44, 'DECRYPTED HARVEST: $0', {
              fontFamily: 'monospace', fontSize: '11px', stroke: '#000000', strokeThickness: 3, color: '#facc15'
            });
            const scoreHUD = this.add.text(12, 60, 'BYTES BYPASSED: 0 MB', {
              fontFamily: 'monospace', fontSize: '11px', stroke: '#000000', strokeThickness: 3, color: '#c084fc'
            });

            (this as any).update = function () {
              glitchGroup.getChildren().forEach((g: any) => {
                g.alpha -= g.alphaDecay;
                if (g.alpha <= 0) g.destroy();
              });

              hackHUD.setText('SEC_MAIN BYPASS LEVEL: ' + Math.min(100, Math.floor(state.bypassPercent)) + '%');
              
              let shieldStr = '';
              for (let s = 0; s < 3; s++) {
                shieldStr += (s < state.systemShields) ? '🛡️' : '💢';
              }
              shieldsHUD.setText('FIREWALL SHIELDS: ' + shieldStr);
              if (state.systemShields === 1) shieldsHUD.setColor('#ef4444');
              else if (state.systemShields === 2) shieldsHUD.setColor('#eab308');
              else shieldsHUD.setColor('#4ade80');

              coinsHUD.setText('DECRYPTED Payouts: $' + state.coinsCollected);
              scoreHUD.setText('DECRYPTED BYTES: ' + Math.floor(state.score) + ' KB');

              hackerLinesGroup.getChildren().forEach((line: any) => {
                line.targetY += 4.5 * state.securityFactor;
                if (line.targetY > 640) line.targetY = 0;
                line.y = line.targetY;
              });

              matrixCodeGroup.getChildren().forEach((textNode: any) => {
                textNode.y += (textNode as any).fallSpeed;
                if (textNode.y > 640) {
                  textNode.y = -40;
                  textNode.x = Phaser.Math.Between(10, 470);
                }
              });

              if (state.isInvulnerable) {
                state.invulnerableTicks--;
                player.alpha = (state.invulnerableTicks % 10 < 5) ? 0.2 : 0.8;
                if (state.invulnerableTicks <= 0) {
                  state.isInvulnerable = false;
                  player.alpha = 1.0;
                }
              }

              let steerX = 0;
              let steerY = 0;
              if (cursors.left.isDown || keyA.isDown) steerX = -1;
              else if (cursors.right.isDown || keyD.isDown) steerX = 1;

              if (cursors.up.isDown || keyW.isDown) steerY = -1;
              else if (cursors.down.isDown || keyS.isDown) steerY = 1;

              const pointer = this.input.activePointer;
              if (pointer.isDown) {
                const diffX = pointer.x - player.x;
                const diffY = pointer.y - player.y;
                if (Math.abs(diffX) > 10) steerX = diffX > 0 ? 1 : -1;
                if (Math.abs(diffY) > 10) steerY = diffY > 0 ? 1 : -1;
              }

              const nodeVelocity = 280;
              player.body.setVelocityX(steerX * nodeVelocity);
              player.body.setVelocityY(steerY * nodeVelocity);

              state.score += 0.25 * state.securityFactor;

              firewallsField.getChildren().forEach((f: any) => {
                if (f.y > 680) f.destroy();
              });
              cleanKeysField.getChildren().forEach((c: any) => {
                if (c.y > 680) c.destroy();
              });
            };
          }
        },
        update: function (this: Phaser.Scene) {
          if ((this as any).update) {
            (this as any).update.call(this);
          }
        }
      }
    };

    phaserGameRef.current = new Phaser.Game(config);

    return () => {
      audio.stopEngine();
      audio.stopSiren();
      if (phaserGameRef.current) {
        phaserGameRef.current.destroy(true);
        phaserGameRef.current = null;
      }
    };
  }, [gameActive, activeGameId]);

  const activeLevelDetails = [
    { num: 1.0, title: "Lv. 1.0 - Midnight Meadows", desc: "Low civilian traffic corridors. Perfect for calibrating your engine.", reward: "1.0x payouts", badge: "TRAINEE" },
    { num: 1.5, title: "Lv. 1.5 - Coastal Highway", desc: "Light coastal breeze. Lanes narrow down with minor bends.", reward: "1.5x payouts", badge: "ROOKIE" },
    { num: 2.0, title: "Lv. 2.0 - Downtown Fog", desc: "Dense fog reduces visibility. Unmarked patrol sirens begins.", reward: "2.0x payouts", badge: "STREET RACER" },
    { num: 2.5, title: "Lv. 2.5 - Expressway Swerve", desc: "Heavy continuous traffic. Dynamic police cruisers pursue aggressively.", reward: "2.5x payouts", badge: "OUTLAW" },
    { num: 3.0, title: "Lv. 3.0 - Thunderstorm Boulevard", desc: "Slip angles drop entirely. Heavy police blockades tracking down coordinates.", reward: "3.0x payouts", badge: "MOST WANTED" },
    { num: 3.5, title: "Lv. 3.5 - The Final Gauntlet", desc: "Extreme speed-traffic, endless police. True legendary street test.", reward: "4.0x payouts", badge: "LEGEND" }
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans p-6 overflow-x-hidden selection:bg-yellow-500 selection:text-slate-950">
      {/* Retrogamer styling background grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#171717_1px,transparent_1px),linear-gradient(to_bottom,#171717_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-40" />

      {/* HEADER CONTROLS */}
      <header className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-neutral-900 pb-6 mb-8 gap-4 relative z-10">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => {
              if (gameActive) {
                if (confirm("Disconnect retro game session? Collected distance won't save!")) {
                  setGameActive(false);
                } else {
                  return;
                }
              }
              audio.stopEngine();
              audio.stopSiren();
              onBackToPersonal();
            }}
            className="p-2 border border-neutral-800 rounded bg-neutral-900/60 hover:text-yellow-500 hover:border-yellow-500/30 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <div>
            <div className="flex items-center space-x-2 text-[10px] font-mono text-yellow-500 tracking-widest font-bold">
              <span>● MULTI-LEVEL ARCADE CHASSIS</span>
              <span className="text-neutral-700">|</span>
              <span>SAVED TO LOCAL_DISK</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-neutral-100 font-mono">
              NEED FOR SPEED BLOOD RUNNER v1.o
            </h1>
          </div>
        </div>

        {/* TOP PANEL STATE METERS */}
        <div className="flex items-center space-x-6 bg-neutral-900 border border-neutral-800/80 p-3 rounded-lg font-mono">
          <div className="flex items-center space-x-2">
            <Coins className="w-5 h-5 text-yellow-500" />
            <div>
              <div className="text-[9px] text-neutral-500 uppercase leading-none">Coins</div>
              <div className="text-sm font-bold text-yellow-400">${saveState.coins}</div>
            </div>
          </div>
          <div className="w-px h-8 bg-neutral-800" />
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-emerald-500" />
            <div>
              <div className="text-[9px] text-neutral-500 uppercase leading-none">High Score</div>
              <div className="text-sm font-bold text-emerald-400">{saveState.highScore} M</div>
            </div>
          </div>
        </div>
      </header>

      {/* GAME OVER MODAL OVERLAY */}
      {gameOverOverlay && (
        <div className="fixed inset-0 z-50 bg-neutral-950/90 backdrop-blur-md flex items-center justify-center p-6 select-none">
          <div className="max-w-md w-full bg-neutral-900 border-2 border-red-500 p-8 rounded-xl text-center space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-red-600 animate-pulse" />
            
            <div className="space-y-2">
              <span className="font-mono text-xs text-red-500 tracking-widest font-bold uppercase block">💥 {wastedReason}</span>
              <h2 className="text-4xl font-extrabold text-white tracking-widest font-mono select-none uppercase">
                WASTED
              </h2>
            </div>

            <div className="bg-neutral-950/80 p-5 rounded border border-neutral-800 space-y-3 font-mono text-xs text-left">
              <div className="flex justify-between">
                <span className="text-neutral-500">Distance Cruise:</span>
                <span className="text-neutral-200 font-bold">{lastScore} Meters</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Coins Harvested:</span>
                <span className="text-yellow-400 font-bold">+${lastCoinsEarned}</span>
              </div>
              <div className="flex justify-between border-t border-neutral-900 pt-2 font-bold select-none">
                <span className="text-neutral-300">New Account Coins:</span>
                <span className="text-yellow-400">${saveState.coins}</span>
              </div>
            </div>

            <p className="text-neutral-500 text-[11px] leading-relaxed">
              Tuner chassis auto-reconstructed. Open the garage to upgrade engine manifolds or handle tolerances.
            </p>

            <div className="flex space-x-3">
              <button 
                onClick={() => {
                  setGameOverOverlay(false);
                  setActiveTab('garage');
                }}
                className="flex-1 py-3 border border-neutral-800 rounded bg-neutral-950 text-neutral-300 font-mono text-xs hover:border-neutral-700 transition-all font-bold"
              >
                VISIT GARAGE
              </button>
              <button 
                onClick={startTheGame}
                className="flex-1 py-3 bg-red-600 hover:bg-red-500 border border-red-500 rounded text-neutral-950 font-mono text-xs transition-all font-bold uppercase select-none"
              >
                CRAWL AGAIN
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE RACER PLAYGROUND CANVAS */}
      {gameActive ? (
        <section className="max-w-3xl mx-auto flex flex-col items-center space-y-4">
          <div className="inline-flex items-center space-x-6 font-mono text-[11px] p-2 bg-neutral-900 text-neutral-400 border border-neutral-800 rounded">
            <span>🕹️ ARROW KEYS / A,D to Steer</span>
            <span>|</span>
            <span>⚡ HOLD SPACEBAR / TAP TOP SCREEN for Nitro</span>
          </div>

          {/* Phaser Target Container frame */}
          <div className="relative border-4 border-neutral-800/80 rounded-xl overflow-hidden bg-neutral-950 shadow-2xl">
            <div id={gameContainerId} className="w-[480px] h-[640px]" />
          </div>

          <div className="flex space-x-4">
            <button 
              onClick={() => {
                if (confirm("Abandon active street race? Progress this run will lose!")) {
                  audio.stopEngine();
                  audio.stopSiren();
                  setGameActive(false);
                }
              }}
              className="px-6 py-2 border border-neutral-800 hover:border-red-500/30 rounded text-xs font-mono text-neutral-400 hover:text-red-400 bg-neutral-900/60 transition-colors uppercase"
            >
              Abuse Engine & Quit
            </button>
          </div>
        </section>
      ) : (
        /* GARAGE DESKTOP & SELECTION INTERFACES */
        <main className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
          
          {/* LEFT SUBNAV PANEL */}
          <div className="lg:col-span-3 space-y-3">
            <button
              onClick={() => setActiveTab('garage')}
              className={`w-full text-left p-4 rounded-lg border font-mono transition-all text-xs flex justify-between items-center ${
                activeTab === 'garage' 
                  ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 font-bold' 
                  : 'bg-neutral-900 border-neutral-800/80 text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <span>⚙️ THE PRIVATE GARAGE</span>
              <ChevronRight className="w-4 h-4 text-neutral-500" />
            </button>

            <button
              onClick={() => setActiveTab('level-select')}
              className={`w-full text-left p-4 rounded-lg border font-mono transition-all text-xs flex justify-between items-center ${
                activeTab === 'level-select' 
                  ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 font-bold' 
                  : 'bg-neutral-900 border-neutral-800/80 text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <span>🗺️ STREET LEVEL SELECT</span>
              <ChevronRight className="w-4 h-4 text-neutral-500" />
            </button>
            
            <div className="p-4 rounded-lg bg-neutral-900/40 border border-neutral-800/60 space-y-3 font-mono text-[10px] text-neutral-500">
              <span className="font-bold text-neutral-300 block">GAME STATS:</span>
              <p>• Save Engine: LocalStorage</p>
              <p>• Physics frame: 60fps</p>
              <p>• Synth nodes: Web Audio</p>
            </div>
          </div>

          {/* MAIN CONFIGURATION DESK */}
          <div className="lg:col-span-9">
            
            {/* TAB_1: GARAGE - UPGRADES & PURCHASING CARS */}
            {activeTab === 'garage' && (
              <div className="space-y-6">
                
                {/* 1. Attributes store */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-6">
                  <div className="flex items-center space-x-2">
                    <Sliders className="w-4 h-4 text-yellow-500" />
                    <h3 className="text-sm font-bold font-mono text-neutral-200">CHASSIS TUNER SHOP</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Upgrade 1: Speed */}
                    <div className="bg-neutral-950 p-4 rounded border border-neutral-800 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className="text-neutral-400">ENGINE PISTON</span>
                          <span className="text-yellow-500">Lv {saveState.upgrades.speed}/5</span>
                        </div>
                        <div className="h-1.5 bg-neutral-900 rounded-full flex gap-1 overflow-hidden">
                          {[1, 2, 3, 4, 5].map(lvl => (
                            <div 
                              key={lvl} 
                              className={`h-full flex-1 rounded-sm ${lvl <= saveState.upgrades.speed ? 'bg-yellow-500' : 'bg-neutral-800'}`} 
                            />
                          ))}
                        </div>
                        <p className="text-[10px] text-neutral-500 leading-normal">
                          Increases maximum top velocity, bringing responsive high-ratio gear outputs.
                        </p>
                      </div>

                      {saveState.upgrades.speed < 5 ? (
                        <button 
                          onClick={() => handleUpgrade('speed')}
                          disabled={saveState.coins < (100 * saveState.upgrades.speed)}
                          className="w-full mt-4 py-2 bg-yellow-500 disabled:bg-neutral-900 disabled:text-neutral-600 disabled:border-transparent border border-yellow-500 text-neutral-950 font-bold font-mono text-2xs rounded tracking-widest hover:bg-yellow-400 transition-colors uppercase"
                        >
                          UPGRADE (${100 * saveState.upgrades.speed})
                        </button>
                      ) : (
                        <div className="w-full mt-4 text-center text-emerald-400 font-mono text-2xs uppercase">MAX TUNED</div>
                      )}
                    </div>

                    {/* Upgrade 2: Handling */}
                    <div className="bg-neutral-950 p-4 rounded border border-neutral-800 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className="text-neutral-400">STEERING SUSPENSION</span>
                          <span className="text-yellow-500">Lv {saveState.upgrades.handling}/5</span>
                        </div>
                        <div className="h-1.5 bg-neutral-900 rounded-full flex gap-1 overflow-hidden">
                          {[1, 2, 3, 4, 5].map(lvl => (
                            <div 
                              key={lvl} 
                              className={`h-full flex-1 rounded-sm ${lvl <= saveState.upgrades.handling ? 'bg-yellow-500' : 'bg-neutral-800'}`} 
                            />
                          ))}
                        </div>
                        <p className="text-[10px] text-neutral-500 leading-normal">
                          Improves response times and increases side-dodge velocities on crowded roads.
                        </p>
                      </div>

                      {saveState.upgrades.handling < 5 ? (
                        <button 
                          onClick={() => handleUpgrade('handling')}
                          disabled={saveState.coins < (100 * saveState.upgrades.handling)}
                          className="w-full mt-4 py-2 bg-yellow-500 disabled:bg-neutral-900 disabled:text-neutral-600 disabled:border-transparent border border-yellow-500 text-neutral-950 font-bold font-mono text-2xs rounded tracking-widest hover:bg-yellow-400 transition-colors uppercase"
                        >
                          UPGRADE (${100 * saveState.upgrades.handling})
                        </button>
                      ) : (
                        <div className="w-full mt-4 text-center text-emerald-400 font-mono text-2xs uppercase">MAX TUNED</div>
                      )}
                    </div>

                    {/* Upgrade 3: Boost */}
                    <div className="bg-neutral-950 p-4 rounded border border-neutral-800 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className="text-neutral-400">NITRO COMPRESSION</span>
                          <span className="text-yellow-500">Lv {saveState.upgrades.boost}/5</span>
                        </div>
                        <div className="h-1.5 bg-neutral-900 rounded-full flex gap-1 overflow-hidden">
                          {[1, 2, 3, 4, 5].map(lvl => (
                            <div 
                              key={lvl} 
                              className={`h-full flex-1 rounded-sm ${lvl <= saveState.upgrades.boost ? 'bg-yellow-500' : 'bg-neutral-800'}`} 
                            />
                          ))}
                        </div>
                        <p className="text-[10px] text-neutral-500 leading-normal">
                          Extends boost cylinder tank volumes, increasing the recovery rates of Nitro.
                        </p>
                      </div>

                      {saveState.upgrades.boost < 5 ? (
                        <button 
                          onClick={() => handleUpgrade('boost')}
                          disabled={saveState.coins < (100 * saveState.upgrades.boost)}
                          className="w-full mt-4 py-2 bg-yellow-500 disabled:bg-neutral-900 disabled:text-neutral-600 disabled:border-transparent border border-yellow-500 text-neutral-950 font-bold font-mono text-2xs rounded tracking-widest hover:bg-yellow-400 transition-colors uppercase"
                        >
                          UPGRADE (${100 * saveState.upgrades.boost})
                        </button>
                      ) : (
                        <div className="w-full mt-4 text-center text-emerald-400 font-mono text-2xs uppercase">MAX TUNED</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Car vehicle selector */}
                <div className="space-y-4">
                  <span className="font-mono text-xs text-neutral-400 block font-bold uppercase tracking-wider">// AVAILABLE TUNER FLIGHT</span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {CAR_TEMPLATES.map((car) => {
                      const isUnlocked = saveState.cars[car.id];
                      const isEquipped = saveState.currentCarId === car.id;
                      const canUnlock = !isUnlocked && saveState.coins >= car.price;

                      return (
                        <div 
                          key={car.id}
                          className={`border rounded-xl p-5 flex flex-col justify-between hover:border-neutral-700 transition-all ${
                            isEquipped 
                              ? 'border-yellow-500 bg-neutral-900/90 shadow-lg shadow-yellow-500/10' 
                              : canUnlock
                                ? 'border-amber-400 bg-neutral-900/80 animate-pulse text-neutral-100 ring-2 ring-amber-500/25'
                                : isUnlocked 
                                  ? 'border-neutral-800 bg-neutral-900/30' 
                                  : 'border-neutral-900 bg-neutral-950/50 opacity-55 text-neutral-400'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className={`font-mono text-[9px] block uppercase font-bold ${canUnlock ? 'text-amber-400 font-bold' : 'text-neutral-500'}`}>
                                  {car.isLegendary ? '⭐ LEGENDARY RUNNER' : canUnlock ? '● READY FOR UNLOCK' : 'STREET PERFORMANCE'}
                                </span>
                                <h4 className={`text-base font-bold font-mono ${isEquipped ? 'text-yellow-400' : 'text-neutral-200'}`}>
                                  {car.displayName}
                                </h4>
                              </div>
                              <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: car.spriteColor, borderColor: '#fff' }} />
                            </div>

                            <p className="text-xs text-neutral-400 font-sans leading-relaxed">
                              {car.description}
                            </p>

                            <div className="space-y-1 bg-neutral-950 p-2.5 rounded text-[10px] font-mono text-neutral-400">
                              <div className="flex justify-between">
                                <span>Engine Output:</span>
                                <span>{car.baseSpeed * 10} HP</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Handling Rating:</span>
                                <span>G-Force {car.baseHandling * 0.15} G</span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-4 flex justify-between items-center border-t border-neutral-900 mt-4">
                            {!isUnlocked && (
                              <div className={`flex items-center space-x-1.5 text-xs font-mono ${canUnlock ? 'text-amber-400 font-bold' : 'text-yellow-500'}`}>
                                <Lock className="w-3.5 h-3.5" />
                                <span>PRICE: ${car.price}</span>
                              </div>
                            )}

                            {isUnlocked ? (
                              <button
                                onClick={() => handlePurchaseCar(car)}
                                className={`px-4 py-1.5 rounded font-mono text-2xs font-bold uppercase transition-all ${
                                  isEquipped 
                                    ? 'bg-yellow-500 text-neutral-950 ring-2 ring-yellow-400' 
                                    : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                                }`}
                              >
                                {isEquipped ? 'EQUIPPED' : 'EQUIP'}
                              </button>
                            ) : (
                              <button
                                onClick={() => handlePurchaseCar(car)}
                                disabled={saveState.coins < car.price}
                                className={`px-4 py-1.5 rounded font-mono text-2xs font-bold uppercase transition-all ${
                                  canUnlock 
                                    ? 'bg-amber-400 text-neutral-950 hover:bg-amber-300 font-black' 
                                    : 'bg-neutral-900 text-neutral-600 disabled:border-transparent'
                                }`}
                              >
                                {saveState.coins >= car.price ? 'UNLOCK CAR' : 'INSUFFICIENT FUNDS'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Launch Button */}
                <div className="pt-4">
                  <button 
                    onClick={startTheGame}
                    className="w-full py-4 bg-linear-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-slate-950 font-bold text-center rounded-xl shadow-lg shadow-amber-950/20 uppercase tracking-widest font-mono text-sm flex items-center justify-center space-x-2"
                  >
                    <Play className="w-5 h-5 fill-slate-950" />
                    <span>LAUNCH ENGINE RUNTIME (LV {selectedLevel.toFixed(1)})</span>
                  </button>
                </div>

              </div>
            )}

            {/* TAB_2: LEVEL SELECT */}
            {activeTab === 'level-select' && (
              <div className="space-y-4">
                <span className="font-mono text-xs text-neutral-400 block font-bold uppercase tracking-wider">// DESIGNATE CORRIDOR MATRIX</span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeLevelDetails.map((level) => {
                    const isSelected = selectedLevel === level.num;

                    return (
                      <div 
                        key={level.num}
                        onClick={() => {
                          audio.playCoin();
                          setSelectedLevel(level.num);
                        }}
                        className={`p-5 rounded-xl border relative cursor-pointer hover:border-neutral-700 transition-all ${
                          isSelected 
                            ? 'border-yellow-500/50 bg-neutral-900/60 shadow-lg shadow-yellow-500/5' 
                            : 'border-neutral-800 bg-neutral-900/20'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <span className="font-mono text-[9px] px-1.5 py-0.5 bg-neutral-950 text-neutral-500 border border-neutral-800 rounded">
                              {level.badge}
                            </span>
                            <h4 className={`text-base font-bold font-mono mt-1.5 ${isSelected ? 'text-yellow-400' : 'text-neutral-200'}`}>
                              {level.title}
                            </h4>
                          </div>
                          
                          {/* Checked light */}
                          <div className={`w-3 h-3 rounded-full border ${isSelected ? 'bg-yellow-400 border-yellow-300 animate-pulse' : 'bg-neutral-800 border-neutral-700'}`} />
                        </div>

                        <p className="text-xs text-neutral-400 font-sans leading-relaxed mb-4">
                          {level.desc}
                        </p>

                        <div className="flex items-center space-x-2 text-[10px] font-mono text-yellow-500 bg-neutral-950/80 p-2 rounded">
                          <CloudRain className="w-3.5 h-3.5" />
                          <span>REWARDS: {level.reward}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-6">
                  <button 
                    onClick={() => {
                      setActiveTab('garage');
                      startTheGame();
                    }}
                    className="w-full py-4 bg-linear-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-slate-950 font-bold text-center rounded-xl font-mono text-sm uppercase tracking-widest flex items-center justify-center space-x-2"
                  >
                    <Play className="w-5 h-5 fill-slate-950" />
                    <span>LAUNCH CHOSEN RUNTIME</span>
                  </button>
                </div>
              </div>
            )}

          </div>

        </main>
      )}

      {/* Retro bottom spacing */}
      <footer className="py-20 text-center font-mono text-[10px] text-neutral-700 mt-12 border-t border-neutral-900 max-w-5xl mx-auto">
        <p>COSMIC TUNED SPEED ENGINE CORE • BUILT WITH PHASER.JS + WEB AUDIO SYNTH • ALL SECONDS ENJOYED REVERBERATES</p>
      </footer>
    </div>
  );
}
