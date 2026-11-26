# Welcome to Bihar — Interactive AI Photobooth

An interactive, touchscreen-friendly AI photobooth web application built for a college Food Fest stall, styled as a traditional Bihar heritage photo studio with Mithila Madhubani artwork, red-and-gold velvet stage curtains, live webcam capture, real AI identity-preserving Bihar portrait generation, and a Thank You gallery with photo download and 30-second auto-reset.

## Features

- **Welcome Screen**: Traditional Bihar-inspired studio aesthetic with Madhubani borders, Mithila Surya emblem, animated diyas, floating petals, and a large **ENTER** button.
- **Curtain Opening Reveal**: ~2-second cinematic red-and-gold velvet curtain parting animation revealing the camera studio.
- **Camera Interface**: Live webcam preview (`MediaDevices API`), ornate Bihar photo frame, 3-second countdown, shutter flash/blade animation, Canvas capture, and **RETAKE** / **CONTINUE** controls.
- **Secure AI Portrait Transformation**: Express backend (`/api/transform`) keeps API keys off the client and transforms the visitor's background into a Bihar cultural heritage studio setting using Google Gemini (`gemini-2.5-flash-image`) or OpenAI (`gpt-image-1`), preserving the visitor's face and identity.
- **Thank You Gallery**: Displays the AI-generated portrait with **DHANYAWAAD! / THANK YOU FOR VISITING BIHAR STALL / *Ek baar Bihar aakar toh dekhiye!***, **DOWNLOAD YOUR PHOTO**, **TAKE ANOTHER PHOTO**, and a **30-second automatic inactivity reset**.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure your AI API key in `.env`:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set `GEMINI_API_KEY` (default, `AI_PROVIDER=gemini`) or `OPENAI_API_KEY` (`AI_PROVIDER=openai`).

   **How to get a Gemini API key:**
   - Open Google AI Studio (`https://aistudio.google.com/apikey`) and sign in with your Google account.
   - Click **Create API key** (select or create a Google Cloud project if prompted).
   - Copy the generated key and paste it into `.env` as `GEMINI_API_KEY=your_key_here`.

3. Run in development (frontend + backend together):
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3001`

4. Or build and run in production mode:
   ```bash
   npm run build
   npm start
   ```
