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
  const [activeTab, setActiveTab] = useState<'garage' | 'level-select'>('garage');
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

    // Audio setup
    audio.startEngine();

    const carData = CAR_TEMPLATES.find(c => c.id === saveState.currentCarId) || CAR_TEMPLATES[0];
    const upg = saveState.upgrades;
    const levelDiff = selectedLevel;

    // Dynamic stats mapping
    // base speed is ~4.5px-11.5px per frame. Engine upgrade adds 0.5px per level
    const speedStat = carData.baseSpeed + (upg.speed - 1) * 0.7;
    // base handling multiplies steering velocity
    const steeringStat = carData.baseHandling + (upg.handling - 1) * 0.9;
    // boost multiplier
    const boostMultiplier = 1.4 + (upg.boost - 1) * 0.15;

    // Level impact
    const trafficDensityScale = levelDiff; // 1.0 to 3.5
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
          // Inside Phasers create callback
          // Set black night background with slight foggy asphalt texture
          this.cameras.main.setBackgroundColor('#09090b');

          // State tracking inside phaser scene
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
          };

          // Render road lines, side markers, streetlights procedurally
          const roadGraphics = this.add.graphics();
          const drawRoadBase = () => {
            roadGraphics.clear();
            // Road margins
            roadGraphics.fillStyle(0x18181b, 1);
            roadGraphics.fillRect(60, 0, 360, 640);

            // Shaded shoulders
            roadGraphics.fillStyle(0x0a0a0a, 1);
            roadGraphics.fillRect(0, 0, 60, 640);
            roadGraphics.fillRect(420, 0, 60, 640);

            // Side boundary lines (Yellow warning paint)
            roadGraphics.lineStyle(2, 0xeab308, 0.7);
            roadGraphics.lineBetween(60, 0, 60, 640);
            roadGraphics.lineBetween(420, 0, 420, 640);
          };
          drawRoadBase();

          // Dotted center road lanes that scroll with speed
          const laneLinesGroup = this.add.group();
          const lanesY = [-80, 0, 80, 160, 240, 320, 400, 480, 560, 640, 720];

          lanesY.forEach(y => {
            // Draw lane markers inside 2-lanes boundary
            const graphic = this.add.graphics();
            graphic.fillStyle(0xffffff, 0.4);
            // Lane 1 divider (180px offset)
            graphic.fillRect(180, y, 6, 40);
            // Lane 2 divider (300px offset)
            graphic.fillRect(300, y, 6, 40);
            
            // Tag with vertical speed handler
            (graphic as any).targetY = y;
            laneLinesGroup.add(graphic);
          });

          // RAIN PARTICLE SYSTEM (手続き的な描画)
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

          // PLAYER CAR
          const playerGraphics = this.add.graphics();
          const drawPlayerCar = (g: Phaser.GameObjects.Graphics) => {
            const bodyColor = parseInt(carData.spriteColor.replace('#', '0x'));
            // Main Chassis
            g.fillStyle(bodyColor, 1);
            g.fillRoundedRect(-16, -28, 32, 56, 6);
            
            // Windshield glass
            g.fillStyle(0x111827, 0.8);
            g.fillRect(-12, -14, 24, 15);
            
            // Nose lights
            g.fillStyle(0xffffff, 0.95);
            g.fillRect(-12, -26, 4, 3);
            g.fillRect(8, -26, 4, 3);

            // Red Brake lights
            g.fillStyle(0xef4444, 0.95);
            g.fillRect(-12, 24, 5, 2);
            g.fillRect(7, 24, 5, 2);

            // Custom spoilers if sports / legendary
            if (carData.id === 'sports-coupe' || carData.id === 'legendary-gtr') {
              g.fillStyle(0x18181b, 1);
              g.fillRect(-18, 22, 36, 4); // Spoiler wing
              g.fillRect(-18, 18, 2, 5); // bracket left
              g.fillRect(16, 18, 2, 5); // bracket right
            }

            // GTR stripes
            if (carData.isLegendary) {
              g.lineStyle(2.5, 0x1d4ed8, 0.8); // Blue racing stripes
              g.lineBetween(-6, -26, -6, 22);
              g.lineBetween(6, -26, 6, 22);
            }
          };

          drawPlayerCar(playerGraphics);
          const player = this.physics.add.existing(playerGraphics) as any;
          player.body.setCollideWorldBounds(true);
          player.x = 240;
          player.y = 520;
          // Set collision bounds rectangle
          player.body.setSize(30, 52);
          player.body.setOffset(-15, -26);

          // AUDIO ENGINE HUM CONNECT
          audio.setEngineSpeed(0.1);

          // MOVEMENT KEYS
          const cursors = this.input.keyboard!.createCursorKeys();
          const keyA = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A);
          const keyD = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D);
          const keyW = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W);
          const keyS = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S);
          const keySpace = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

          // OBSTACLE TRAFFIC CARS GROUP
          const trafficGroup = this.physics.add.group();
          const spawnTraffic = () => {
            if (!this.sys.isActive()) return;

            const lanesX = [120, 240, 360]; // 3 discrete grid corridors
            const chosenX = Phaser.Math.RND.pick(lanesX);

            // Ensure no duplicate tight pileups on the exact same corridor
            let spacingClear = true;
            trafficGroup.getChildren().forEach((existing: any) => {
              if (Math.abs(existing.x - chosenX) < 10 && existing.y < 120) {
                spacingClear = false;
              }
            });

            if (!spacingClear) return;

            const tCar = this.add.graphics();
            const colors = [0xd1d5db, 0x9ca3af, 0xe11d48, 0x2563eb, 0x16a34a, 0x4f46e5, 0xd97706];
            const randomColor = Phaser.Math.RND.pick(colors);

            // Draw commuter car shape
            tCar.fillStyle(randomColor, 1);
            tCar.fillRoundedRect(-14, -25, 28, 50, 4);
            // Windshield
            tCar.fillStyle(0x111827, 0.7);
            tCar.fillRect(-10, -11, 20, 11);
            // Amber Headlights
            tCar.fillStyle(0xfef08a, 0.85);
            tCar.fillRect(-10, -23, 3, 2);
            tCar.fillRect(7, -23, 3, 2);

            this.physics.add.existing(tCar);
            const trBody = tCar.body as Phaser.Physics.Arcade.Body;
            trBody.setSize(26, 46);
            trBody.setOffset(-13, -23);

            tCar.x = chosenX;
            tCar.y = -80;
            // Commuter drifts down. Scroll velocity scales based on player speed and level speed multipliers
            const trafficSpeed = (3 + state.levelDifficulty * 1.1) + Phaser.Math.FloatBetween(-1, 2);
            trBody.setVelocityY(trafficSpeed * 30);

            trafficGroup.add(tCar);
          };

          // SPAWN TACTICAL COINS
          const coinsGroup = this.physics.add.group();
          const spawnCoin = () => {
            if (!this.sys.isActive()) return;
            const lanesX = [120, 240, 360];
            const chosenX = Phaser.Math.RND.pick(lanesX);

            const coinG = this.add.graphics();
            // Golden concentric circles
            coinG.fillStyle(0xeab308, 1);
            coinG.fillCircle(0, 0, 8);
            coinG.lineStyle(1.5, 0xfef08a, 1);
            coinG.strokeCircle(0, 0, 6);

            this.physics.add.existing(coinG);
            const cBody = coinG.body as Phaser.Physics.Arcade.Body;
            cBody.setSize(16, 16);
            cBody.setOffset(-8, -8);
            
            coinG.x = chosenX;
            coinG.y = -40;
            cBody.setVelocityY(160); // Drifts down at fixed pace

            coinsGroup.add(coinG);
          };

          // SPAWN PURSUING POLICE
          const policeGroup = this.physics.add.group();
          const spawnPolice = () => {
            if (!this.sys.isActive() || !policePursuitActive) return;

            // Warning siren audio
            audio.startSiren();

            const pCar = this.add.graphics();
            // Black and white cruiser paint
            pCar.fillStyle(0x171717, 1);
            pCar.fillRoundedRect(-15, -27, 30, 54, 5);
            pCar.fillStyle(0xf5f5f5, 1);
            pCar.fillRect(-15, -10, 30, 18); // White midsection doors
            pCar.fillStyle(0x111827, 0.85); // canopy
            pCar.fillRect(-11, -12, 22, 12);

            // Flashing sirens blue/red bar
            pCar.fillStyle(0x3b82f6, 1); // Blue left
            pCar.fillRect(-8, -2, 7, 3);
            pCar.fillStyle(0xef4444, 1); // Red right
            pCar.fillRect(1, -2, 7, 3);

            this.physics.add.existing(pCar);
            const pBody = pCar.body as Phaser.Physics.Arcade.Body;
            pBody.setSize(27, 48);
            pBody.setOffset(-14, -24);

            pCar.x = Phaser.Math.RND.pick([120, 240, 360]);
            pCar.y = -100;
            
            // Police speeds aggressively, pursues player laterally
            pBody.setVelocityY(280 + state.levelDifficulty * 20);

            policeGroup.add(pCar);
          };

          // Timers scaled relative to difficulty levels
          const baseCommuterSpawns = 1350 / (0.8 + trafficDensityScale * 0.4);
          const commuterTimer = this.time.addEvent({
            delay: baseCommuterSpawns,
            callback: spawnTraffic,
            callbackScope: this,
            loop: true
          });

          const coinTimer = this.time.addEvent({
            delay: 1550,
            callback: spawnCoin,
            callbackScope: this,
            loop: true
          });

          const policeTimer = this.time.addEvent({
            delay: 6000 + Phaser.Math.Between(1000, 3000),
            callback: spawnPolice,
            callbackScope: this,
            loop: true
          });

          // COLLISION CALLBACKS
          const handleCollision = (obj1: any, obj2: any) => {
            audio.playCrash();
            audio.stopEngine();
            audio.stopSiren();

            const payout = state.coinsCollected;
            setLastScore(Math.floor(state.score));
            setLastCoinsEarned(payout);
            
            let isPoliceWasted = false;
            if (policeGroup.contains(obj2)) {
              isPoliceWasted = true;
            }

            setWastedReason(isPoliceWasted ? 'BUSTED BY HIGHWAY PATROL' : 'COLLIDED WITH STREET TRAFFIC');

            // Dispatch update back to React state with final payout calculations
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
          };

          const handleCollectCoin = (obj1: any, coinObj: any) => {
            audio.playCoin();
            state.coinsCollected += Math.round(10 * state.levelDifficulty); // Multiplier rewards per difficulty level
            coinObj.destroy();
          };

          this.physics.add.overlap(player, trafficGroup, handleCollision, undefined, this);
          this.physics.add.overlap(player, policeGroup, handleCollision, undefined, this);
          this.physics.add.overlap(player, coinsGroup, handleCollectCoin, undefined, this);

          // Onscreen text panels for score HUD
          const scoreText = this.add.text(12, 12, 'SCORE: 0', { 
            fontSize: '11px', 
            fontFamily: 'monospace', 
            stroke: '#000000', 
            strokeThickness: 3 
          });
          const coinsText = this.add.text(12, 28, 'BAL: $0', { 
            fontSize: '11px', 
            fontFamily: 'monospace', 
            stroke: '#000000', 
            strokeThickness: 3, 
            color: '#fbbf24' 
          });
          const fuelText = this.add.text(12, 44, 'NITRO: 100%', { 
            fontSize: '10px', 
            fontFamily: 'monospace', 
            stroke: '#000000', 
            strokeThickness: 2, 
            color: '#34d399' 
          });

          // Screen speed streak lines during Nitro
          const blurGraphics = this.add.graphics();

          // STATE UPDATE LOOP
          (this as any).update = function () {
            // SCROLL ROAD BACKGROUND
            const activePlayerSpeed = state.isNitroActive 
              ? state.playerSpeed * boostMultiplier 
              : state.playerSpeed;

            // Speed hum audio frequency adjustments
            const humRatio = activePlayerSpeed / 18;
            audio.setEngineSpeed(humRatio);

            state.score += activePlayerSpeed * 0.05;
            scoreText.setText('CRUISING: ' + Math.floor(state.score) + ' M');
            coinsText.setText('COINS: ' + state.coinsCollected);
            fuelText.setText('NITRO RECOVERY: ' + Math.floor(state.nitroFuel) + '%');

            // Scroll dotted lines and traffic proportionately to give high motion contrast
            laneLinesGroup.getChildren().forEach((line: any) => {
              line.targetY += activePlayerSpeed;
              if (line.targetY > 640) {
                line.targetY = -80;
              }
              line.y = line.targetY;
            });

            // Update procedural clean rain fall
            rainDrops.forEach((drop: any) => {
              drop.y += drop.fallSpeed + activePlayerSpeed * 0.55;
              if (drop.y > 640) {
                drop.y = -40;
                drop.x = Phaser.Math.Between(0, 480);
              }
            });

            // Draw NITRO Speed Lines if boosted
            blurGraphics.clear();
            if (state.isNitroActive) {
              blurGraphics.lineStyle(1.5, 0x60a5fa, 0.45);
              for (let j = 0; j < 8; j++) {
                const strikeX = 60 + Phaser.Math.Between(0, 360);
                const startY = Phaser.Math.Between(-100, 300);
                blurGraphics.lineBetween(strikeX, startY, strikeX, startY + 120);
              }
            }

            // STEER ACTIONS (MOUSE / TOUCH / BUTTONS OR HARD KEYBOARDS)
            let steerX = 0;
            if (cursors.left.isDown || keyA.isDown) {
              steerX = -1;
            } else if (cursors.right.isDown || keyD.isDown) {
              steerX = 1;
            }

            // Keyboard speed tweak (slowing down/nudging up)
            let steerY = 0;
            if (cursors.up.isDown || keyW.isDown) {
              steerY = -0.52;
            } else if (cursors.down.isDown || keyS.isDown) {
              steerY = 0.52;
            }

            // Mouse relative swipe steer or tap movement
            const pointer = this.input.activePointer;
            if (pointer.isDown) {
              // Drift focus toward clicked pointer X
              const diffX = pointer.x - player.x;
              if (Math.abs(diffX) > 10) {
                steerX = diffX > 0 ? 1 : -1;
              }
              // Pointer taps top of screen triggers Nitro automatically for responsive mobile experience
              if (pointer.y < 200 && state.nitroFuel > 10) {
                if (!state.isNitroActive) {
                  audio.playBoost();
                }
                state.isNitroActive = true;
              }
            }

            // Apply calculated movement vectors
            player.body.setVelocityX(steerX * state.steeringSpeed * 32);
            player.body.setVelocityY(steerY * state.steeringSpeed * 15);

            // NITRO BOOST SPACEBAR INITIATOR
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
                state.nitroFuel += 0.15; // Slow ambient nitro charger
              }
            }

            // AGGRESSIVE POLICE INTERVENE MECHANIC (AI lateral steer)
            policeGroup.getChildren().forEach((p: any) => {
              if (p.y > 640) {
                p.destroy();
                audio.stopSiren();
              } else if (p.y < player.y && p.y > 50) {
                // Steer police cruiser sideways mirroring player lane to cut off escape
                const sideDiff = player.x - p.x;
                if (Math.abs(sideDiff) > 8) {
                  const pBody = p.body as Phaser.Physics.Arcade.Body;
                  pBody.setVelocityX(sideDiff > 0 ? 95 : -95);
                }
              }
            });

            // Trash off-screen traffic boundaries to optimize memory and frame rate
            trafficGroup.getChildren().forEach((commuter: any) => {
              if (commuter.y > 680) {
                commuter.destroy();
              }
            });

            coinsGroup.getChildren().forEach((c: any) => {
              if (c.y > 680) {
                c.destroy();
              }
            });
          };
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
  }, [gameActive]);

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
              RETRO TRAFFIC RUNNER v3.5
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

                      return (
                        <div 
                          key={car.id}
                          className={`bg-neutral-905 border rounded-xl p-5 flex flex-col justify-between hover:border-neutral-700 transition-all ${
                            isEquipped 
                              ? 'border-yellow-500/55 bg-neutral-900/60 shadow-lg shadow-yellow-500/5' 
                              : isUnlocked 
                                ? 'border-neutral-800 bg-neutral-900/30' 
                                : 'border-neutral-900/80 bg-neutral-950/60 opacity-60'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="font-mono text-[9px] text-neutral-500 block uppercase font-bold">
                                  {car.isLegendary ? '⭐ LEGENDARY RUNNER' : 'STREET PERFORMANCE'}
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
                              <div className="flex items-center space-x-1.5 text-xs text-yellow-500 font-mono">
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
                                className="px-4 py-1.5 bg-yellow-500 disabled:bg-neutral-900 disabled:text-neutral-600 disabled:border-transparent text-neutral-950 rounded font-mono text-2xs font-bold uppercase transition-all"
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
