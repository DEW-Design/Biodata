# 2026-12-07 - BCM site lab held back from mohan-wips, bcm-project and dla pushed

- **Dec 7 2026: BCM site lab held back from mohan-wips, bcm-project and dla pushed.** The designer: "/proto/bcm-site?tab=records is not needed", then asked that the bcm-project and dla labs be pushed to mohan-wips.
  **Decided.** The bcm-site lab (`app/proto/bcm-site`, version 2 of the BCM lab) is not committed or pushed, and its entry is taken out of the `/proto` index (`app/proto/page.tsx`), so no link on the pushed branch leads to it. Its files stay on the designer's machine, untracked: nothing was deleted, because the work is not in git and cannot be recovered once removed. bcm-project does not import from bcm-site (bcm-site imports from bcm-project), so the pushed labs stand alone. The shared project-detail changes the bcm-site lab used (its record extras, visit tables, species list) are pushed, as bcm-project uses them too.
  **Earlier entries stand.** `2026-12-02-03` and `2026-12-03-02` describe the bcm-site lab as built; they are history and are not rewritten.
  **Open.** Whether the bcm-site lab is deleted for good, or kept and pushed later. Which of the Records tab, or the whole lab, "not needed" meant was not settled: the designer's answer was to push bcm-project and dla, so the lab is held back, not deleted.
  **Verified.** See the report for this task.
