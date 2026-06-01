/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Resource, User } from './types';

// Pre-configured mock users
export const DEFAULT_USERS = [
  {
    id: 'usr_student',
    name: 'Pavithra Kumar',
    email: 'student@school.edu',
    password: 'student123',
    role: 'student' as const,
    avatarColor: 'bg-indigo-500',
    createdAt: '2026-01-15T08:30:00Z'
  },
  {
    id: 'usr_admin',
    name: 'Professor Vance (Admin)',
    email: 'admin@school.edu',
    password: 'admin123',
    role: 'admin' as const,
    avatarColor: 'bg-emerald-600',
    createdAt: '2025-09-01T09:00:00Z'
  }
];

// Sample materials to seed on first load
export const SEED_RESOURCES: Resource[] = [
  {
    id: 'res_1',
    title: 'Data Structures Quick Reference Cheat Sheet',
    subject: 'Computer Science',
    description: 'A comprehensive summary of common data structures (Arrays, Trees, Graphs, Hash Tables) including their time and space complexity for search, insert, and delete operations.',
    type: 'pdf',
    fileName: 'data_structures_cheatsheet.pdf',
    fileSize: '420 KB',
    content: `DATA STRUCTURES QUICK CHEAT SHEET
=============================================
Subject: Computer Science
Compiled Code: CS-201
Last Revised: June 2026

1. ARRAY
   - Access: O(1)
   - Search: O(N)
   - Insertion: O(N)
   - Deletion: O(N)
   - Pros: Fast element access, contiguous database chunk of memory.
   - Cons: Fixed size, expensive shift/insertions.

2. SINGLY LINKED LIST
   - Access: O(N)
   - Search: O(N)
   - Insertion: O(1) [if pointer has target]
   - Deletion: O(1)
   - Pros: Dynamically sized, fast insertion at positions.
   - Cons: No backward operations, pointer storage overhead.

3. BINARY SEARCH TREE (BST)
   - Access: O(log N) average, O(N) worst
   - Search: O(log N) average, O(N) worst
   - Insertion: O(log N) average, O(N) worst
   - Deletion: O(log N) average, O(N) worst
   - Balanced versions (AVL, Red-Black) guarantee O(log N).

4. HASH TABLE
   - Access: N/A
   - Search: O(1) average, O(N) worst (high collisions)
   - Insertion: O(1) average
   - Deletion: O(1) average

5. GRAPH REPRESENTATIONS
   - Adjacency Matrix: O(V^2) memory. Best for dense graphs.
   - Adjacency List: O(V + E) memory. Best for sparse graphs.
   - Breadth-First Search (BFS): Queue-based, shortest path.
   - Depth-First Search (DFS): Stack-based (or recursion).`,
    uploaderId: 'usr_admin',
    uploaderName: 'Professor Vance (Admin)',
    uploaderEmail: 'admin@school.edu',
    createdAt: '2026-05-10T14:15:30Z',
    downloadsCount: 142,
    flagCount: 0
  },
  {
    id: 'res_2',
    title: 'Calculus II: Dynamic Methods of Integration',
    subject: 'Mathematics',
    description: 'Detailed study notes covering advanced integration methodologies: U-substitution, Integration by Parts, Trigonometric Substitution, and Partial Fraction Decomposition with worked examples.',
    type: 'note',
    content: `# CALCULUS II: INTEGRATION TECHNIQUES SUMMARY

## 1. Integration by Parts
Derived directly from the product rule of differentiation:
$$\\int u \\, dv = uv - \\int v \\, du$$

To choose $u$ and $dv$, use the **LIATE** preference rule:
- **L**ogarithmic functions ($ln(x)$)
- **I**nverse trigonometric functions ($arctan(x)$)
- **A**lgebraic functions ($x^2, 3x$)
- **T**rigonometric functions ($sin(x)$)
- **E**xponential functions ($e^x$)

### Worked Example:
Calculate: $\\int x \\cos(x) \\, dx$
Let: 
- $u = x \\implies du = dx$
- $dv = \\cos(x)\\,dx \\implies v = \\sin(x)$

Applying the formula:
$$\\int x \\cos(x) \\, dx = x \\sin(x) - \\int \\sin(x) \\, dx = x \\sin(x) + \\cos(x) + C$$

---

## 2. Trigonometric Substitution
Use when integrand forms contain:
1. $\\sqrt{a^2 - x^2} \\implies$ Substitute $x = a \\sin(\\theta)$
2. $\\sqrt{a^2 + x^2} \\implies$ Substitute $x = a \\tan(\\theta)$
3. $\\sqrt{x^2 - a^2} \\implies$ Substitute $x = a \\sec(\\theta)$

## 3. Partial Fractions Checklist
When resolving improper rational functions $\\frac{P(x)}{Q(x)}$:
- Step 1: If $\\operatorname{deg}(P) \\ge \\operatorname{deg}(Q)$, perform polynomial long division first.
- Step 2: Factor the denominator $Q(x)$ completely.
- Step 3: Write out expansion terms for linear $(Ax+B)$ and quadratic factors.`,
    uploaderId: 'usr_student',
    uploaderName: 'Pavithra Kumar',
    uploaderEmail: 'student@school.edu',
    createdAt: '2026-05-24T18:40:00Z',
    downloadsCount: 89,
    flagCount: 0
  },
  {
    id: 'res_3',
    title: 'Awesome Interactive Calculus Visualizer (Desmos)',
    subject: 'Mathematics',
    description: 'A fantastic, free interactive math graphics visualization tool to plot vector spaces, integrals, and coordinate geometry instantly.',
    type: 'link',
    content: 'https://www.desmos.com/calculator',
    uploaderId: 'usr_student',
    uploaderName: 'Pavithra Kumar',
    uploaderEmail: 'student@school.edu',
    createdAt: '2026-05-20T09:30:00Z',
    downloadsCount: 57,
    flagCount: 0
  },
  {
    id: 'res_4',
    title: 'Cellular Biology - Organelle Functions Lecture Slide Notes',
    subject: 'Biology',
    description: 'Essential revision notes outlining eukaryotic organelle structures (Mitochondria, Chloroplasts, Golgi Apparatus, ER, Lysosomes) and membrane transport mechanisms.',
    type: 'note',
    content: `# CELLULAR BIOLOGY: EUKARYOTIC ORGANELLE OVERVIEW

## 1. Mitochondria (The Powerhouse)
- **Structure:** Double-membraned. Outer membrane is smooth; inner membrane is folded into convolutions called cristae, enclosing the mitochondrial matrix.
- **Function:** Primary site of cellular aerobic respiration. Generates ATP (adenosine triphosphate) via the electron transport chain and Krebs cycle.
- **DNA:** Contains independent, paternal/maternal circular mitochondrial DNA (mtDNA) of dynamic origin.

## 2. Chloroplasts (Plant Cells Only)
- **Structure:** Contains flattened thylakoid discs stacked into grana, floating inside the stroma.
- **Function:** Captures photon light energy to synthesize glucose from CO2 and water during photosynthesis.

## 3. Endoplasmic Reticulum (ER)
- **Rough ER:** Embedded with active ribosomes. Modifies and folds proteins designated for membrane routing or secretion.
- **Smooth ER:** Lacks ribosomes. Synthesizes vital lipids, phospholipids, and steroid hormones; assists in metabolic detox.

## 4. Golgi Apparatus (The Post Office)
- **Function:** Receives proteins/lipids from ER, modifies them (e.g., glycosylation), sorts them, and packages them in vesicles for extracellular distribution.`,
    uploaderId: 'usr_admin',
    uploaderName: 'Professor Vance (Admin)',
    uploaderEmail: 'admin@school.edu',
    createdAt: '2026-04-28T10:05:00Z',
    downloadsCount: 104,
    flagCount: 0
  },
  {
    id: 'res_5',
    title: 'Introduction to Quantum Mechanics & Schrödinger Eq',
    subject: 'Physics',
    description: 'A study notes draft detailing the historical backdrop of wave-particle duality, photon quantization, and interpreting the time-independent Schrödinger wave equation.',
    type: 'note',
    content: `# FUNDAMENTALS OF QUANTUM MECHANICS

## 1. Plancks Quantization
Energy is not emitted continuously but rather in discrete packets called quanta:
$$E = h\\nu$$
Where $h = 6.626 \\times 10^{-34} \\text{ J\\cdot s}$ is Planck constant.

## 2. De Broglie Relation
Matter possesses wave-like properties. The wavelength of a moving particle of momentum $p$ is:
$$\\lambda = \\frac{h}{p} = \\frac{h}{mv}$$

## 3. The Schrödinger Equation
The central formulation for predicting state evolution in non-relativistic systems.

### Time-Independent Wave Form (1D):
$$-\\frac{\\hbar^2}{2m} \\frac{d^2\\psi(x)}{dx^2} + V(x)\\psi(x) = E\\psi(x)$$

Where:
- $\\hbar = \\frac{h}{2\\pi}$ (Reduced Planck constant)
- $\\psi(x)$ is the spatial wave function
- $V(x)$ is the potential energy profile
- $E$ is the total energy eigenstate of the system

### Wave Function Interpretation:
Max Born proposed that the square magnitude of the wave function represents a probability density:
$$P(x) = |\\psi(x)|^2$$
Thus, the probability of finding the particle within range $[a, b]$ is:
$$\\int_{a}^{b} |\\psi(x)|^2 \\, dx$$

For a physical particle, the total probability across all space must equal 1 (Normalization):
$$\\int_{-\\infty}^{\\infty} |\\psi(x)|^2 \\, dx = 1$$`,
    uploaderId: 'usr_admin',
    uploaderName: 'Professor Vance (Admin)',
    uploaderEmail: 'admin@school.edu',
    createdAt: '2026-05-18T16:22:15Z',
    downloadsCount: 71,
    flagCount: 0
  },
  {
    id: 'res_6',
    title: 'Periodic Trends & Elements Classification reference',
    subject: 'Chemistry',
    description: 'A quick guide on key recurring properties inside the modern periodic table: Electronegativity, Atomic Radius, Electron Affinity, and Ionization Potential.',
    type: 'pdf',
    fileName: 'periodic_table_trends.pdf',
    fileSize: '310 KB',
    content: `PERIODIC TRENDS QUICK STUDY SHEET
=============================================
Subject: Inorganic Chemistry
Module: Periodicity & Bonding

1. ATOMIC RADIUS
   - Trend down a Group: INCREASES (addition of new electron shells outweighs greater nuclear charge).
   - Trend left-to-right across a Period: DECREASES (effective nuclear charge z_eff pulls outer electrons closer).

2. IONIZATION ENERGY (IE)
   - Energy required to remove the outermost electron from a gaseous atom.
   - Trend down a Group: DECREASES (valence electrons are further and heavily shielded).
   - Trend left-to-right across a Period: INCREASES (electrons bound much more tightly by strong nuclei).

3. ELECTRONEGATIVITY (EN)
   - Spark tendency of an atom to attract bonding electron pairs.
   - Trend down a Group: DECREASES.
   - Trend left-to-right across a Period: INCREASES.
   - Fluorine is the most electronegative element (value: 4.0).

4. ELECTRON AFFINITY (EA)
   - Energy change when an electron is added to a neutral gaseous atom.
   - Trend left-to-right: GENERALLY BECOMES MORE EXOTHERMIC (except inert noble gases and group 2 filled s-orbitals).`,
    uploaderId: 'usr_student',
    uploaderName: 'Pavithra Kumar',
    uploaderEmail: 'student@school.edu',
    createdAt: '2026-05-02T11:45:00Z',
    downloadsCount: 48,
    flagCount: 0
  }
];

export const MOCK_SUBJECTS = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Engineering',
  'Literature',
  'History'
];

// LocalStorage Persistence Helpers
const KEYS = {
  RESOURCES: 'study_platform_resources',
  USERS: 'study_platform_users',
  SESSION: 'study_platform_session'
};

export function getStoredResources(): Resource[] {
  try {
    const data = localStorage.getItem(KEYS.RESOURCES);
    if (!data) {
      localStorage.setItem(KEYS.RESOURCES, JSON.stringify(SEED_RESOURCES));
      return SEED_RESOURCES;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse resources from localStorage', e);
    return SEED_RESOURCES;
  }
}

export function saveResources(resources: Resource[]): void {
  try {
    localStorage.setItem(KEYS.RESOURCES, JSON.stringify(resources));
  } catch (e) {
    console.error('Failed to save resources to localStorage', e);
  }
}

export function getStoredUsers(): typeof DEFAULT_USERS {
  try {
    const data = localStorage.getItem(KEYS.USERS);
    if (!data) {
      localStorage.setItem(KEYS.USERS, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse users from localStorage', e);
    return DEFAULT_USERS;
  }
}

export function saveUsers(users: typeof DEFAULT_USERS): void {
  try {
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  } catch (e) {
    console.error('Failed to save users to localStorage', e);
  }
}

export function getStoredSession(): User | null {
  try {
    const data = localStorage.getItem(KEYS.SESSION);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Failed to parse session from localStorage', e);
    return null;
  }
}

export function saveSession(user: User | null): void {
  try {
    if (user) {
      localStorage.setItem(KEYS.SESSION, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.SESSION);
    }
  } catch (e) {
    console.error('Failed to save session to localStorage', e);
  }
}
