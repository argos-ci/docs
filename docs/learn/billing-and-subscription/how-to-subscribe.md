---
description: >-
  Move from the free Hobby plan to a Pro team, with a 14-day trial, Stripe
  checkout, or GitHub Marketplace — and manage the subscription afterwards.
---

# How to subscribe

Paid plans belong to **teams**, not to personal accounts. A personal account stays on the free [Hobby plan](pricing-plans.md) forever, so upgrading means creating a team on the Pro plan and transferring your projects to it.

{% hint style="info" %}
Your first team starts on a **14-day Pro trial**, with no credit card required. If you have already used your trial, you go straight to Stripe Checkout instead.
{% endhint %}

### Upgrade a Hobby account to a Pro team

{% stepper %}
{% step %}

### Create a team

From your personal account, go to **Settings → Billing** and select **Create a Team**.

![The Plan card of a personal account on the Hobby plan](../../.gitbook/assets/hobby-plan-card.png)
{% endstep %}

{% step %}

### Name the team and continue

Enter a team name, then select **Continue**. The line above the button tells you what happens next.

If you have never used the Pro trial, the team is created immediately on a 14-day trial — no payment details are asked for.

![The Create a Team form starting a 14-day Pro plan trial](../../.gitbook/assets/create-team-trial.png)

If you have already used your trial, you are redirected to Stripe Checkout to complete the subscription before the team becomes usable.

![The Create a Team form redirecting to Stripe](../../.gitbook/assets/create-team-checkout.png)

{% hint style="info" %}
The optional **Let @your-domain emails join this team** checkbox only appears if you have a verified company email address. It can be changed later in the team settings.
{% endhint %}
{% endstep %}

{% step %}

### Transfer your projects

Your existing projects stay on your personal account until you move them. For each project, go to **Settings → Transfer Project**, select **Transfer**, then pick the new team.

![Selecting the destination team in the Transfer Project dialog](../../.gitbook/assets/transfer-project-select-team.png)

The next screen lists the builds and screenshots that will move, and confirms the plan change, before you select **Transfer**.

The [project API keys](../account-and-access/project-api-keys.md) linked only to the project move with it, so CI keeps uploading. An API key also linked to other projects stays with your personal account and stops working for the transferred project.
{% endstep %}

{% step %}

### Add a payment method

During the trial, the team's **Settings → Billing** page shows how many days are left. Select **Add a payment method** to open the Stripe portal and enter your card. Without it, [uploads stop when the trial ends](#when-the-trial-ends).

![The Plan card of a team on the Pro trial](../../.gitbook/assets/team-pro-trial-plan-card.png)
{% endstep %}
{% endstepper %}

{% hint style="info" %}
The Pro plan's base price is charged at the start of each billing period. Extra screenshots beyond the included volume are billed at the end of the period, based on actual usage. See [Usage & spend management](spend-management.md).
{% endhint %}

### Subscribe through GitHub Marketplace

To pay through your GitHub invoice instead of a card, start the subscription from the [Argos page on GitHub Marketplace](https://github.com/marketplace/argos-ci). Make sure you upgrade the correct organization.

{% hint style="warning" %}
GitHub does not allow **invoiced GitHub accounts** to purchase paid plans on the Marketplace. If you see the error "Unfortunately, invoiced customers cannot purchase paid plans on the GitHub Marketplace", [subscribe through Stripe](#subscribe-through-stripe) instead.
{% endhint %}

### When the trial ends

If the team has a payment method, the paid plan starts and uploads continue. If it has none when the trial ends, or when it goes past the 35,000 included screenshots:

- **Uploads stop.** Argos rejects new builds and media, and the CI upload fails with "Build rejected: subscribe to a Pro plan to use Team features."
- **Pull requests wait.** New commits get no Argos status, so a required Argos check keeps them from merging.
- **Nothing is deleted.** Members can still open and review existing builds, and the baselines are there when uploads resume.

To resume uploads, select **Subscribe** in the banner at the top of the team pages, which opens Stripe Checkout. Owners and billing members can also select **Extend trial** there, once per team, to get 14 more days. After a canceled subscription, the banner shows **Subscribe** too.

To continue on the free Hobby plan instead, an owner can [transfer the projects](#transfer-your-projects) to a personal account.

### Manage your subscription

Team [owners and billing members](../account-and-access/team-members-and-roles.md#billing-role) manage the subscription from the team's settings:

- **Payment method and billing details**: in **Settings → Billing**, select **Payment and billing details** to open the Stripe customer portal. You can change the card, the billing name, email and address, and the tax ID there.
- **Invoices**: open **Settings → Invoices** to view and download them.
- **Receipts**: Stripe emails a receipt after each payment, to the billing email. That is the email entered at checkout, or the one of the person who started the trial. To send receipts to your finance team, change it under **Payment and billing details**.
- **Cancel**: use the **Cancel subscription** card at the bottom of **Settings → Billing**.

If you subscribed through GitHub Marketplace, select **Manage on GitHub** in **Settings → Billing** instead: GitHub handles the payment, the invoices and the cancellation.

### Next steps

- [Pricing plans](pricing-plans.md) – Compare what each plan includes
- [Usage & spend management](spend-management.md) – Track usage and set spend limits
