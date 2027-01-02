// Which version of the game our own apps on a computer get from the site: some minutes after a release a job of its own has made it (.github/workflows/for-apps.yml, deploy/apps.sh).
/** Of which commit it is and when it was made, or null: then the apps stay with what they have. */
export async function follows(at = `${process.env.SITE_URL}/native.json`): Promise<{ web: string; at: number } | null> {
  try {
    const { web, made } = JSON.parse((await (await fetch(at, { cache: 'no-store', signal: AbortSignal.timeout(2000) })).json()).list);
    return { web, at: made };
  } catch {
    return null;
  }
}
