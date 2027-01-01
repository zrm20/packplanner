# Review the configuration coverage walkthrough

Run `npm run prototype:coverage` from this branch and open
[the prototype](http://localhost:3000/?variant=A). It opens in Locker with sample
gear, an empty pack plan, and no active configuration. The bottom review controls
switch between the two walkthroughs and reset the sample. Switching variants
also starts a fresh sample.

- **A · My Pack setup** — Open My Pack, select **Create a configuration**, then
  **New configuration**. Coverage shows all requirements and their matching gear
  together. Start either shelter action from the shelter row.
- **B · Settings setup** — Open Settings, select **Configurations** under
  **Trip planning**, then **New configuration**. Coverage puts gaps first. Open
  **Fill shelter gap** for the matching gear and both shelter actions.

## Walk through either variant

1. Name the configuration **Summer overnight**. Add **rain × 1**,
   **base-layer × 2**, and **shelter × 1**. Choose **Save and use in My Pack** and
   look for the active configuration name.
2. Choose **Add gear from Locker**. Use the plus beside **Rain jacket**,
   **Base-layer shirt**, and **Tent**. Return to the **My Pack** tab and confirm
   each planned quantity is one.
3. Choose **View coverage**. Rain is met at **1/1** with the jacket. Base-layer
   is partial at **1/2** with the shirt. Shelter is missing at **0/1** because the
   planned tent has no tag. The header arrow returns to My Pack from the
   coverage overview.
4. Try **Tag planned gear**, then **Edit Tent**. Enter **shelter** in **Tags**
   and save. The form returns to the coverage screen you came from, where
   shelter should read **1/1** with the tent.
5. Choose **Reset sample** and repeat the setup for the other path. Try
   **Create Locker item** from the shelter gap. Enter **Tarp** as its name, a
   positive weight such as **1 lb**, and **shelter** in **Tags**. Save. The new
   item appears under **Matching Locker gear** while shelter is still **0/1**.
   Use the plus beside Tarp to bring shelter to **1/1**.

My Pack still has its separate **Checklist** action for gear you've physically
packed. The walkthrough uses planned quantities, regardless of checkmarks.

## Review questions

- Where did you expect to create or switch configurations?
- Which screen titles and transitions made it clear where you were? Where did
  you have to look around or take an unexpected step?
- Where should the edit and create forms return you? If the new gear is in the
  Locker but still missing from the plan, is the next step obvious?
