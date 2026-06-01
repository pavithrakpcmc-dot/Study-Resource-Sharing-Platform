/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarColor: string;
  createdAt: string;
}

export type ResourceType = 'pdf' | 'note' | 'link';

export interface Resource {
  id: string;
  title: string;
  subject: string;
  description: string;
  type: ResourceType;
  content: string; // note: raw text/markdown. link: URL string. pdf: base64 string or sample text content
  fileName?: string;
  fileSize?: string;
  uploaderId: string;
  uploaderName: string;
  uploaderEmail: string;
  createdAt: string;
  downloadsCount: number;
  flagCount: number;
}
