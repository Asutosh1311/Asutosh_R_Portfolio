/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  technologies: string[];
  keyLearnings: string[];
  githubUrl?: string;
  demoUrl?: string;
  category: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  description: string;
  highlights: string[];
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credentialUrl?: string;
}

export interface Car {
  id: string;
  name: string;
  displayName: string;
  price: number;
  unlocked: boolean;
  baseSpeed: number;
  baseHandling: number;
  description: string;
  spriteColor: string; // Hex color or styling for drawing
  isLegendary?: boolean;
}

export interface GameSaveState {
  coins: number;
  highScore: number;
  cyberHighScore?: number;
  currentCarId: string;
  levelsCompleted: number; // 1.0 to 3.5
  upgrades: {
    speed: number; // level 1-5
    handling: number; // level 1-5
    boost: number; // level 1-5
  };
  cars: { [key: string]: boolean };
}
