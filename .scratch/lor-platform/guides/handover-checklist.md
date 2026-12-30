# Handover checklist

**DRAFT.** This is a template with the rows filled in and the answers left blank. Nothing here is a decision. The three of you (Sahith, Pranush, Varun) and the client fill in the blanks at the handover session (ticket 30). Rule 9 from the work split applies: the client owns the accounts, and the team's access is removed or logged. "Nobody can change the records directly" is untrue while any of us holds the database password, so every row below must end with a named owner who is not one of us, or a written exception.

Legend for the last column: **Removed** (team access deleted), **Logged** (team access kept, every use is recorded and reported to the client), **Exception** (kept, with the reason and an end date written down).

## 1. Accounts and credentials

| What | Why it matters | Held by now | Client owner after handover | Recovery method | Team access afterwards |
|---|---|---|---|---|---|
| Hosting account (staging and live) | Whoever holds it can deploy or stop the system | | | | |
| Database admin login | Can change any record, including history | | | | |
| App database login | Must not be able to edit or delete audit rows (P1) | | | | |
| Backup storage and its encryption key | A backup nobody can decrypt is worthless | | | | |
| Domain name and DNS | Controls where the address points | | | | |
| Office email used for alerts and resets | Receives recovery and security messages | | | | |
| Authenticator seed for the PA | Needed to re-enrol the PA's phone | | | | |
| Politician's passkey and lost-phone recovery (V5) | A broken phone must not stop all approvals | | | | |
| Code repository | Who can change the program | | | | |
| Letterhead image and signature image (loaded in Settings at launch) | Never stored anywhere but the system | | | | |
| Any other account we create (monitoring, error tracking, deploy tokens) | List every one | | | | |

## 2. Launch conditions

Each line is ticked only when there is evidence: a ticket, a test run, a date, a name.

| Condition | Done? | Evidence (ticket, date, who witnessed) |
|---|---|---|
| The PA's login has been tried against every politician-only action and refused each time (ticket 26) | | |
| Two approvals at the same moment for the last slot give exactly one letter | | |
| The client has accepted a printed letter next to a real one (V6) | | |
| The lost-phone process has been rehearsed (V5) | | |
| A backup has been restored, not just taken (V9) | | |
| Server and account ownership after handover is agreed in writing (section 1 above) | | |
| The PA and the politician each completed a simulated week unaided (ticket 27) | | |
| The lawyer has answered what the office must do to store full Aadhaar numbers and use a scanned signature | | |
| The guides in this folder were followed by someone who did not build the system, on staging | | |

No real Aadhaar number or signature goes into the system before the lawyer line is ticked.

## 3. Open client decisions that change the guides

| Question | Default currently built | Client's answer |
|---|---|---|
| X3 Language (English only, or English and Telugu) | English only | |
| Q3 New date on a carried-over request | PA confirms it | |
| Q5 Approve past the weekly quota | No; change the quota in Settings | |
| Q6 Cancel returns the slot | Yes | |
| X2 PA device, browser, printer, and the politician's phone | Desktop browser, A4, modern phone | |
| X7 PA can edit or withdraw a request | No | |
| X11 Meaning of removing from the priority list | Back to the normal queue | |

## 4. After launch: who fixes problems, and for how long

To be agreed in writing by all three, before launch.

| Item | Agreed answer |
|---|---|
| Who fixes a problem with the screens | |
| Who fixes a problem with rules, quotas or history | |
| Who fixes a problem with logins, letters or hosting | |
| How the client reports a problem (channel, and who receives it) | |
| How quickly someone answers, and how quickly it is fixed | |
| For how long this support lasts, and what happens when it ends | |
| Who reviews changes (working rule 2: Varun reviews Pranush, Pranush reviews Sahith, Sahith reviews Varun) | |

The payment split between the three of you is a separate written agreement and is not covered here.

## 5. Sign-off

| Name | Role | Date | Signature |
|---|---|---|---|
| | Client (politician or his authorised office) | | |
| Sahith | | | |
| Pranush | | | |
| Varun | | | |
