"""Post one video to TikTok + YouTube + Instagram of one niche via the Buffer API (one Buffer account per niche).

    python3 tools/buffer_post.py post.json      # post to all 3 channels, then wait and print status + links

post.json: {"niche": "tech"|"cars"|"body", "file": "<name in videos/>", "thumb": ms,
            "tiktok": caption, "yt_title": "... #shorts" (<= 60 chars), "yt_desc": text, "ig": caption,
            optional "only": ["youtube"] (subset of tiktok/youtube/instagram), "branch": git branch of the file (default main)}
API key from env BUFFER_KEY_TECH / BUFFER_KEY_FACTPULSE / BUFFER_KEY_TINY (never write keys into the repo).
Each post is sent exactly once; do not re-run after an error without checking Buffer first.
"""
import json
import os
import sys
import time
import urllib.request

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'upload'))
from video_repo import oeffentlich, postfertig  # noqa: E402

NICHES = {  # key env, [tiktok, youtube, instagram] channel ids, youtube category
    'tech': ('BUFFER_KEY_TECH', ['6b19c2225ead0a865d746937', '6b19c2015ead0a865d746203', '6b19c1d05ead0a865d745c64'], '28'),
    'cars': ('BUFFER_KEY_FACTPULSE', ['6b19cb2f5ead0a865d75009f', '6b19cb465ead0a865d75017c', '6b19cb195ead0a865d74ffbd'], '27'),
    'body': ('BUFFER_KEY_TINY', ['6b19c3745ead0a865d749c15', '6b19c30d5ead0a865d748dd5', '6b19c86f5ead0a865d74e552'], '27'),
}
RAW = 'https://raw.githubusercontent.com/ichiich36/shorts-uploads/%s/videos/' % os.environ.get('BUFFER_RAW_BRANCH', 'main')  # branch override only for tests before merge
MUT = ('mutation($i:CreatePostInput!){ createPost(input:$i){ __typename ... on PostActionSuccess { post { id status } } '
       '... on MutationError { message } } }')


def gql(key, query, variables=None):
    req = urllib.request.Request('https://api.buffer.com', json.dumps({'query': query, 'variables': variables or {}}).encode(),
                                 {'Authorization': 'Bearer ' + os.environ[key], 'Content-Type': 'application/json'})
    return json.loads(urllib.request.urlopen(req, timeout=120).read())


def main():
    c = json.load(open(sys.argv[1]))
    key, ch, cat = NICHES[c['niche']]
    base = dict(schedulingType='automatic', mode='shareNow', needsApproval=False,
                assets=[{'video': {'url': oeffentlich(RAW.replace('/main/', '/%s/' % c.get('branch', 'main')) + c['file']), 'metadata': {'thumbnailOffset': int(c.get('thumb', 1000))}}}])
    postfertig(base['assets'][0]['video']['url'])  # nur 1440x2560 geht raus (QUALITAET.md Punkt 13)
    posts = [('tiktok', dict(channelId=ch[0], text=c['tiktok'], metadata={'tiktok': {'isAiGenerated': True}})),
             ('youtube', dict(channelId=ch[1], text=c['yt_desc'], metadata={'youtube': {
                 'title': c['yt_title'], 'privacy': 'public', 'categoryId': cat, 'madeForKids': False,
                 'notifySubscribers': True, 'isAiGenerated': True}})),
             ('instagram', dict(channelId=ch[2], text=c['ig'], metadata={'instagram': {
                 'type': 'reel', 'shouldShareToFeed': True, 'isAiGenerated': True}}))]
    ids = {}
    for name, p in posts:
        if name not in c.get('only', [name]):
            continue
        try:
            r = gql(key, MUT, {'i': {**base, **p}})
            res = r.get('data', {}).get('createPost') or r
            print(name, json.dumps(res))
            if res.get('post'):
                ids[name] = res['post']['id']
        except Exception as e:
            print(name, 'ERROR', e)
    time.sleep(60)
    for name, pid in ids.items():
        r = gql(key, '{ post(input:{id:"%s"}){ status externalLink error{message} } }' % pid)
        print(name, json.dumps(r.get('data', {}).get('post')))


if __name__ == '__main__':
    main()
