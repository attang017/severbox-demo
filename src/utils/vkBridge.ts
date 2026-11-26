import bridge from '@vkontakte/vk-bridge';

export interface VkUserBasic {
  id: number;
  first_name: string;
  last_name: string;
}

export function isInsideVkEnv(): boolean {
  try {
    return bridge.isEmbedded() || window.location.search.includes('vk_app_id=');
  } catch {
    return false;
  }
}

export async function initVkBridge(): Promise<boolean> {
  try {
    await bridge.send('VKWebAppInit');
    return true;
  } catch {
    return false;
  }
}

export async function fetchVkUserInfo(): Promise<VkUserBasic | null> {
  if (!isInsideVkEnv()) return null;
  try {
    const info = await bridge.send('VKWebAppGetUserInfo');
    return {
      id: info.id,
      first_name: info.first_name,
      last_name: info.last_name,
    };
  } catch {
    return null;
  }
}

export function triggerHaptic(style: 'light' | 'medium' | 'heavy' = 'light'): void {
  if (!isInsideVkEnv()) return;
  try {
    bridge.send('VKWebAppTapticImpactOccurred', { style }).catch(() => {});
  } catch {
    // ignore outside VK
  }
}
