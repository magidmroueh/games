# Dev helper: append a per-game block into messages.play. Usage: python3 scripts/addmsg.py < block.ts
import sys
p = 'src/i18n/messages.ts'
s = open(p).read()
block = sys.stdin.read().rstrip() + '\n'
end = s.rindex('  },\n};')
s = s[:end] + block + s[end:]
open(p, 'w').write(s)
