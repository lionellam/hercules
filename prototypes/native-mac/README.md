# Hercules for Mac · Log prototype

This prototype measures whether the on-device Apple Intelligence model can
produce a reviewable expense draft. The shared storage experiment uses the
existing Hercules expense API on an isolated local demo server.

## Try the parser

On an Apple silicon Mac running macOS 26 or later with Apple Intelligence ready:

```sh
cd prototypes/native-mac
swift run HerculesLog
```

Enter a sample note such as `Lunch at Toast Box for SGD 12.50 yesterday`.
The program displays the draft and offers editable fields: press Return to keep
a suggestion, or type `-` to clear it. If the model is unavailable, enter the
fields manually. This mode keeps the note and draft
in memory for the duration of the program.

## Try a save on the isolated demo app

Use the project’s local development setup with a separate local database,
a demo allow-list entry, dev sign-in enabled and the web app bound to
`127.0.0.1:3238`. Then run:

```sh
swift run HerculesLog --save-demo
```

The prototype signs in as the demo account in an ephemeral session. It loads
that account’s active categories and default currency. Only typing `save`
after review sends an expense. The note is labelled `[TEST]`. Sign into the
same local demo app in a browser and check History, then clean up the test
entry and demo invite as described in the project instructions.

The CLI is the engineering prototype. The Mac window below follows
[the Log mock](../../design/native-mac-log-prototype.html). Live desktop authentication is a separate design
decision. The demo client only accepts its hardcoded loopback server and
rejects redirects.

## Try the Mac window

Run `swift run HerculesMac` to open the two-pane Log window. The app uses
sample categories until you connect the local demo server. Use **Connect demo**
to load the demo account's categories and enable saving labelled test expenses.
The demo connection remains restricted to the loopback server above.

## Checks on the model's answer

Both programs share `Sources/HerculesCore`, which checks each suggestion against
the note:

- **Amount:** left blank when it isn't in the note, or when the note has two or
  more different prices with cents ("coffee 4.20 and lunch 8.50"). Whole-number
  prices can't be told apart from other numbers, so check those in review.
- **Currency:** a currency named in the note is used whatever the model says.
  Otherwise the account's default is used, or the model's suggestion with a
  warning. Nothing carries over from the expense before.
- **Edited:** as in the web app, an expense is marked edited only when a
  suggested detail was changed.

## Evaluation

Compare the amount, currency, date, merchant and category with the expected
values for sample notes. Include relative and explicit dates, abbreviated
merchant names, foreign currency, omitted amounts and multiple amounts.
Record response times and corrections separately from save verification.

The 25 made-up notes used on 20 December 2026, with the answers accepted as
correct, are in [evaluation/sample-notes.json](evaluation/sample-notes.json).
Out of 75 answers (each note three times), the web app's Claude parser got every
detail right in 73 and Apple's on-device model in 25. The worklog has the details.
