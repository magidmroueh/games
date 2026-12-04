# Dev helper: register a game in the registry. Usage: python3 scripts/register.py <folder> <exportName>
import sys
folder, name = sys.argv[1], sys.argv[2]
p = 'src/games/registry.ts'
s = open(p).read()
imp = f"import {{ {name} }} from './{folder}';"
if imp not in s:
    last = s.rindex("from './")
    eol = s.index('\n', last)
    s = s[:eol+1] + imp + '\n' + s[eol+1:]
    s = s.replace('\n];', f'\n  {name},\n];', 1)
open(p, 'w').write(s)
