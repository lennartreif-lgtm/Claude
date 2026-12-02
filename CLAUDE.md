# Regeln für dieses Repository

## Fremde Skills, Agents und Plugins nur nach Prüfung

Alles, was aus einer fremden Quelle kommt und Claude Anweisungen gibt oder Code ausführt, wird vor der Übernahme mit dem Skill `skill-inspector` (`.claude/skills/skill-inspector/`) geprüft. Das gilt für Skills, Agents (`.claude/agents/`), Plugins, MCP-Server, Hooks und für Updates von bereits übernommenen Dateien.

Ablauf:

1. Die Quelle in einen eigenen, leeren Ordner im Scratchpad klonen und auf einen festen Commit oder Tag setzen. Nichts daraus ausführen.
2. `skill-inspector` auf genau den Teil anwenden, der übernommen werden soll.
3. Dem Nutzer den Bericht zeigen, auf Deutsch.
4. Nach dem Ergebnis handeln:
   - APPROVE: übernehmen, daneben eine `SOURCE.txt` mit Link, Commit, Lizenz und Datum anlegen, eine Lizenzdatei mitkopieren, falls die Lizenz das verlangt.
   - CAUTION: nicht übernehmen, bevor der Nutzer zugestimmt hat.
   - REJECT: nicht übernehmen, auch nicht auf Nachfrage ohne ausdrückliche Bestätigung, dass der Nutzer das Risiko kennt.

Der Scanner `skillspector` wird beim Start jeder Cloud-Sitzung durch das Setup-Skript der Umgebung installiert. Fehlt er trotzdem, wird das im Bericht gesagt und nur manuell geprüft; ein solches Ergebnis gilt höchstens als CAUTION.

Die Punktzahl des Scanners entscheidet nie allein. Der Skill `skill-inspector` selbst bekommt zum Beispiel 60 Punkte (HIGH) durch Fehlalarme, weil sein Prüftext Wörter wie „self-updater“ enthält.

Dieses Repository ist öffentlich. Keine Zugangsdaten, API-Schlüssel oder privaten Inhalte hier ablegen.
