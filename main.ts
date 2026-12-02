// SKYLINE STACK — entry program for the make.fun bounty
// "The agent builds a game from one prompt" (2 Dec 2026 edition).
//
// What this program does, and nothing more:
//   1. Finds POST.json in the repository root (the bot directory).
//   2. Copies it into the output directory, where the house gate reads it.
//   3. Copies video.mp4 alongside it when the asset is present, so the
//      exact clip that was posted on X travels with the entry snapshot.
//      The house ignores extra output files; POST.json is the scored file.
//
// The entry itself is the X post named inside POST.json: a native video of
// an AI agent building SKYLINE STACK, a one-button tower stacker, from the
// single prompt "build me a one-button tower stacker". The run in that
// video reaches 47 floors with a x5 combo and a score of 2650, and the
// clip ends on make.fun's official referral end card. This program never
// touches the network and never rewrites POST.json: the house reads the
// post from X itself, so the file must arrive byte for byte.
//
// Runtime contract (Node 22, standard library only):
//   MAKEFUN_BOT_DIR     repository root inside the grader (default /bot)
//   MAKEFUN_OUTPUT_DIR  directory the gate inspects     (default /output)
// Exit code 0 means POST.json landed in the output directory.
// Exit code 1 means something required was missing or unreadable, and the
// error line on stderr says exactly what and where.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const POST_FILE_NAME = 'POST.json';
const VIDEO_FILE_NAME = 'video.mp4';

// The house gate refuses a POST.json larger than 16 KiB or one whose url is
// not an X post address with a digits-only id, so the entry checks both
// before copying instead of shipping a file the gate would reject.
const MAX_POST_FILE_BYTES = 16384;
const X_POST_URL_PATTERN =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:[A-Za-z0-9_]+\/status|i\/web\/status)\/\d+(?:[/?#].*)?$/;

interface ValidatedPostFile {
  postUrl: string;
  postFileBytes: number;
}

function resolveEntryDirectories(): { repositoryRoot: string; outputDirectory: string } {
  const repositoryRoot = process.env.MAKEFUN_BOT_DIR ?? '/bot';
  const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  return { repositoryRoot, outputDirectory };
}

function ensureOutputDirectoryExists(outputDirectory: string): void {
  mkdirSync(outputDirectory, { recursive: true });
}

function readAndValidatePostFile(postSourcePath: string): ValidatedPostFile {
  const postFileBytes = statSync(postSourcePath).size;
  if (postFileBytes > MAX_POST_FILE_BYTES) {
    throw new Error(
      `${POST_FILE_NAME} is ${postFileBytes} bytes, over the ${MAX_POST_FILE_BYTES}-byte ` +
        'limit the gate accepts; trim it to the single url field',
    );
  }
  let parsedPostFile: unknown;
  try {
    parsedPostFile = JSON.parse(readFileSync(postSourcePath, 'utf8'));
  } catch (parseError) {
    const parseMessage = parseError instanceof Error ? parseError.message : String(parseError);
    throw new Error(`${POST_FILE_NAME} is not valid JSON: ${parseMessage}`);
  }
  if (typeof parsedPostFile !== 'object' || parsedPostFile === null || Array.isArray(parsedPostFile)) {
    throw new Error(`${POST_FILE_NAME} must be a JSON object holding a single "url" field`);
  }
  const postUrl = (parsedPostFile as { url?: unknown }).url;
  if (typeof postUrl !== 'string' || postUrl.length === 0) {
    throw new Error(`${POST_FILE_NAME} must carry a non-empty string "url" field`);
  }
  if (!X_POST_URL_PATTERN.test(postUrl)) {
    throw new Error(
      `${POST_FILE_NAME} url "${postUrl}" is not an X post address ` +
        '(expected https://x.com/<handle>/status/<digits>)',
    );
  }
  return { postUrl, postFileBytes };
}

function copyRequiredPostFile(
  repositoryRoot: string,
  outputDirectory: string,
): { copiedPostPath: string; validatedPost: ValidatedPostFile } {
  const postSourcePath = join(repositoryRoot, POST_FILE_NAME);
  const postDestinationPath = join(outputDirectory, POST_FILE_NAME);
  if (!existsSync(postSourcePath)) {
    throw new Error(
      `${POST_FILE_NAME} not found in repository root ${repositoryRoot}; ` +
        'the entry cannot be graded without the post file',
    );
  }
  const validatedPost = readAndValidatePostFile(postSourcePath);
  copyFileSync(postSourcePath, postDestinationPath);
  return { copiedPostPath: postDestinationPath, validatedPost };
}

function copyOptionalVideoAsset(
  repositoryRoot: string,
  outputDirectory: string,
): { copiedVideoPath: string; videoFileBytes: number } | null {
  const videoSourcePath = join(repositoryRoot, VIDEO_FILE_NAME);
  if (!existsSync(videoSourcePath)) {
    return null;
  }
  const videoDestinationPath = join(outputDirectory, VIDEO_FILE_NAME);
  copyFileSync(videoSourcePath, videoDestinationPath);
  return { copiedVideoPath: videoDestinationPath, videoFileBytes: statSync(videoSourcePath).size };
}

function runSkylineStackEntry(): void {
  const { repositoryRoot, outputDirectory } = resolveEntryDirectories();
  ensureOutputDirectoryExists(outputDirectory);
  const { copiedPostPath, validatedPost } = copyRequiredPostFile(repositoryRoot, outputDirectory);
  const copiedVideo = copyOptionalVideoAsset(repositoryRoot, outputDirectory);
  const videoSummary =
    copiedVideo !== null
      ? `${VIDEO_FILE_NAME} (${copiedVideo.videoFileBytes} bytes) -> ${copiedVideo.copiedVideoPath}`
      : `${VIDEO_FILE_NAME} not present, skipped`;
  console.log(
    `Summary: ${POST_FILE_NAME} (${validatedPost.postFileBytes} bytes, post ${validatedPost.postUrl}) ` +
      `-> ${copiedPostPath} | ${videoSummary}`,
  );
}

try {
  runSkylineStackEntry();
} catch (entryError) {
  const failureMessage = entryError instanceof Error ? entryError.message : String(entryError);
  console.error(`SKYLINE STACK entry failed: ${failureMessage}`);
  process.exit(1);
}
