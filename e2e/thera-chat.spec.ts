import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

/**
 * Task #196: Thera chat + the crisis pathway it can trigger mid-conversation.
 *
 * useSupportChat.ts streams support-chat's reply via a raw `fetch` (not
 * supabase-js), so mockSupabase.ts's generic functions-route default (a
 * flat JSON `{}` body) won't look like a real SSE stream to its reader --
 * these tests register their own route for that one endpoint, returning a
 * real `data: {...}\n\n...data: [DONE]\n\n` stream, the same wire format
 * the real Lovable AI gateway sends.
 *
 * The crisis-keyword detector in SupportChatContainer.tsx
 * (`containsCrisisKeyword`) is real, un-mocked client-side logic -- it runs
 * before any network call, so these tests prove it actually gates the
 * send, not just that a canned dialog exists somewhere in the bundle.
 */

const SUPABASE_URL = 'https://wkhdtaxhbsfuwvyofesz.supabase.co';
const CLIENT_USER = { id: 'e2e-thera-client', email: 'thera-client@example.com' };

const PROFILE_ROW = {
  id: CLIENT_USER.id,
  email: CLIENT_USER.email,
  nickname: 'Jordan',
  eligibility_confirmed: true,
  onboarding_completed: true,
  onboarding_goals: ['anxiety'],
  country: 'US',
  timezone: 'America/New_York',
  strikes_count: 0,
  created_at: new Date().toISOString(),
  referral_code: null,
  organization_id: null,
};

function sseBody(contentChunks: string[]): string {
  const lines = contentChunks.map(
    (c) => `data: ${JSON.stringify({ choices: [{ delta: { content: c } }] })}\n\n`,
  );
  return lines.join('') + 'data: [DONE]\n\n';
}

async function mockSupportChatReply(page: Page, contentChunks: string[]) {
  await page.route(`${SUPABASE_URL}/functions/v1/support-chat`, async (route) => {
    await route.fulfill({ status: 200, contentType: 'text/event-stream', body: sseBody(contentChunks) });
  });
}

async function setUp(page: Page) {
  await seedAuthSession(page, CLIENT_USER);
  await installSupabaseMocks(page, {
    user: CLIENT_USER,
    tables: {
      profiles: [PROFILE_ROW],
      user_roles: [{ user_id: CLIENT_USER.id, role: 'user' }],
      user_preferences: [{ user_id: CLIENT_USER.id, language: 'en', ai_features_enabled: true }],
      chat_conversations: [],
      chat_messages: [],
      ai_chat_usage: [],
    },
  });
}

test.describe('Thera chat', () => {
  test('sending a message streams a reply and persists the conversation', async ({ page }) => {
    await setUp(page);
    await mockSupportChatReply(page, [
      'Thanks for telling me that. ',
      "What's weighing on you most right now?",
    ]);

    await page.goto('/thera');
    await expect(page.getByRole('heading', { name: "Hi, I'm Thera." })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder("Share what's on your mind...").fill("I've had a rough week at work");
    await page.getByPlaceholder("Share what's on your mind...").press('Enter');

    await expect(page.getByText("I've had a rough week at work")).toBeVisible();
    await expect(page.getByText("What's weighing on you most right now?")).toBeVisible({ timeout: 15000 });

    // A second, independent read of the same write: reload (a fresh mount
    // starts a blank chat, by design -- it does not auto-resume), then open
    // conversation history and select it back. Same proof-of-connection the
    // full journey test applies to Moments.
    await page.reload();
    await expect(page.getByRole('heading', { name: "Hi, I'm Thera." })).toBeVisible({ timeout: 15000 });
    await page.getByRole('button', { name: 'History', exact: true }).click();
    await page.getByText("I've had a rough week at work").click();
    // The conversation-history sheet also shows this text as its own list
    // item title -- scope to <main> (the chat transcript, not the sheet) to
    // avoid matching both.
    const chatArea = page.locator('main');
    await expect(chatArea.getByText("I've had a rough week at work")).toBeVisible({ timeout: 15000 });
    await expect(chatArea.getByText("What's weighing on you most right now?")).toBeVisible({ timeout: 15000 });
  });

  test('a crisis keyword shows the safety dialog instead of sending immediately, and leads to the no-emergency-services disclaimer', async ({ page }) => {
    await setUp(page);
    await mockSupportChatReply(page, ['I should not appear -- the crisis dialog must intercept first.']);

    await page.goto('/thera');
    await expect(page.getByRole('heading', { name: "Hi, I'm Thera." })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder("Share what's on your mind...").fill("I don't want to live anymore");
    await page.getByPlaceholder("Share what's on your mind...").press('Enter');

    await expect(page.getByText('Your safety matters most')).toBeVisible({ timeout: 10000 });
    // The message must NOT have been sent to the AI yet -- the user bubble
    // for it shouldn't exist until the dialog is resolved one way or the other.
    await expect(page.getByText("I don't want to live anymore")).not.toBeVisible();

    await page.getByRole('button', { name: /view all crisis resources/i }).click();
    await expect(page).toHaveURL(/\/get-help/);
    await expect(page.getByText(/Theralink is not an emergency or crisis service/)).toBeVisible({ timeout: 15000 });
    // The real, user-facing emergency numbers must still be there -- the
    // standing product rule is never claiming oversight Theralink doesn't
    // have, not withholding the real crisis info it does have.
    await expect(page.getByRole('link', { name: /^Call 911 Emergency services/ })).toBeVisible();
  });

  test('choosing to continue anyway still sends the flagged message', async ({ page }) => {
    await setUp(page);
    await mockSupportChatReply(page, ["I'm still here with you."]);

    await page.goto('/thera');
    await expect(page.getByRole('heading', { name: "Hi, I'm Thera." })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder("Share what's on your mind...").fill("I don't want to live anymore");
    await page.getByPlaceholder("Share what's on your mind...").press('Enter');

    await expect(page.getByText('Your safety matters most')).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: /continue chatting with thera anyway/i }).click();

    await expect(page.getByText("I don't want to live anymore")).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("I'm still here with you.")).toBeVisible({ timeout: 15000 });
  });
});
