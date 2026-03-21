import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { Strategy as DiscordStrategy } from 'passport-discord';
import prisma from '../../config/database.js';

export const configurePassport = () => {
  // Google Strategy
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/api/auth/google/callback',
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value;
            if (!email) {
              return done(new Error('No email found in Google profile'));
            }

            const oauthData = {
              provider: 'google',
              providerId: profile.id,
              accessToken,
              refreshToken,
              email,
              username: profile.displayName || email.split('@')[0],
              avatar: profile.photos?.[0]?.value,
            };

            return done(null, oauthData);
          } catch (error) {
            return done(error as Error);
          }
        }
      )
    );
  }

  // GitHub Strategy
  if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    passport.use(
      new GitHubStrategy(
        {
          clientID: process.env.GITHUB_CLIENT_ID,
          clientSecret: process.env.GITHUB_CLIENT_SECRET,
          callbackURL: process.env.GITHUB_CALLBACK_URL || 'http://localhost:3000/api/auth/github/callback',
          scope: ['user:email'],
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value;
            if (!email) {
              return done(new Error('No email found in GitHub profile'));
            }

            const oauthData = {
              provider: 'github',
              providerId: profile.id,
              accessToken,
              refreshToken,
              email,
              username: profile.username || email.split('@')[0],
              avatar: profile.photos?.[0]?.value,
            };

            return done(null, oauthData);
          } catch (error) {
            return done(error as Error);
          }
        }
      )
    );
  }

  // Discord Strategy
  if (process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET) {
    passport.use(
      new DiscordStrategy(
        {
          clientID: process.env.DISCORD_CLIENT_ID,
          clientSecret: process.env.DISCORD_CLIENT_SECRET,
          callbackURL: process.env.DISCORD_CALLBACK_URL || 'http://localhost:3000/api/auth/discord/callback',
          scope: ['identify', 'email'],
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const email = profile.email;
            if (!email) {
              return done(new Error('No email found in Discord profile'));
            }

            const oauthData = {
              provider: 'discord',
              providerId: profile.id,
              accessToken,
              refreshToken,
              email,
              username: profile.username || email.split('@')[0],
              avatar: profile.avatar ? `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png` : undefined,
            };

            return done(null, oauthData);
          } catch (error) {
            return done(error as Error);
          }
        }
      )
    );
  }
};
