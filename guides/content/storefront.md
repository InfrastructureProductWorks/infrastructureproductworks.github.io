# IPW Storefront User Guide

End to end instructions for the current evaluation application

Infrastructure Product Works | Version 1.0 | September 24, 2026

Use this guide to choose a product, submit a synthetic order, understand admission results, and inspect the evidence for that order. The current public application ends at governed review. Completing an order does not create infrastructure.

To see how Storefront serves as a reference for other clients, choose a cloud and check which regions appear. Note the information you enter, the defaults IPW supplies and the review result. A future assistant would need to respect the same choices and explain the same outcome. [Agent discovery and ordering](/agentic-interoperability/) describes the planned design.

Storefront is the request experience within the [IPW platform design](/operating-model/#unified-platform). The target operating model distinguishes [standard requests from exceptions](/operating-model/#risk-based-paths): valid existing authority can support routine fulfillment, while a new or exceptional decision follows customer policy. The review stop documented below is the current synthetic preview's exact boundary, not a requirement for a fresh manual approval on every future request. The [existing-estate adoption path](/operating-model/#existing-estate) remains a target; the cost-lab reuse fixture does not discover or adopt live resources.

## 1 Getting started

Open [Storefront](https://infrastructureproductworks-storefront-44yf.onrender.com/). If a hosting startup screen appears, allow the application to finish loading. No cloud account or cloud credentials are needed for this evaluation.

Use fictional values throughout. The public preview uses a shared, temporary order ledger. Other visitors may see submitted order metadata while the service is running. The evaluation identity selector and the initials in the header do not authenticate you or provide a private workspace. A service restart can clear the ledger.

Only **Cloud Foundation Environment** is orderable. The current order form supports AWS in us-east-1 and Google Cloud in us-east1. Development environment, standard-dev profile, and internal data classification are platform defaults.

Managed Interconnect, Data Platform Environment, Security Services, and Kubernetes Platform have **Coming Soon** controls. Their catalog cards explain product direction; they cannot be ordered in this preview.

## 2 Find the right product

You can browse directly or start with the Product Advisor.

1. To browse, go to **Catalog** or **Our Product Menu**. Use the provider and product filters or **Search products or orders**. Choose **All** and clear the search to restore the complete menu.
2. For guided selection, enter a fictional request in **What are you trying to accomplish?** For example: “I need a development environment for a fictional internal application.”
3. Select the appropriate **Environment**, **Data**, **Availability**, and **Lifecycle** context. For this exercise, choose Development, Internal, Business hours, and Ongoing.
4. Select **Help me choose**. Read the recommendation, rationale, alternatives, and follow-up questions.
5. If an orderable recommendation fits, use its selection control to continue. You can also choose **Order Now** on the Cloud Foundation Environment card.

The advisor is deterministic in this preview and does not call a live model. Choosing Production in the advisor does not enable a production order.

| Advisor outcome | What to do |
| --- | --- |
| RECOMMENDED | Review the proposed product and confirm that it fits before continuing. |
| OPTIONS_AVAILABLE | Compare the alternatives and make the selection yourself. |
| MORE_INFORMATION_REQUIRED | Add the missing business context and submit the advisor request again. |

## 3 Configure and submit an order

In **Configure your order**, select **Commercial — Entra entitlement mapping** as the evaluation identity. This fixture supplies the expected ownership values. Keep those values for the first exercise.

| Field | Sample value |
| --- | --- |
| Order name | guide-demo-aws |
| Application | Synthetic Guide App |
| Business unit | Digital Products |
| Owning team | payments-team |
| Cost center | 12345 |
| Cloud | Amazon Web Services |
| Approved region | AWS us-east-1 |

1. Enter the sample order and application names. Confirm the business unit, team, and cost center match the selected fixture.
2. Select the cloud. Check the approved region again after changing providers; the available region changes with the provider.
3. Read the acknowledgment about submitting a governed product order for review and leave it checked if you intend to continue.
4. Select **Submit for governed review** once. Wait for the submission message to finish.
5. Confirm **Order admitted for governed review**, an order identifier, and a SHA-256 order digest appear.
6. Find your named order in **Review Queue**. Confirm its application, cloud, region, admission result, and workflow state.

For the sample AWS exercise, the current fixture displayed an estimated maximum of $1,800 per month. This is a synthetic policy estimate used by the demonstration, not a bill or a current cloud price quote.

## 4 Understand admission and review states

Admission checks product entitlement, ownership, cost-center binding, budget, delegated cost ceiling, and quota. Read the admission result separately from the workflow state.

| Admission result | Workflow result | User action |
| --- | --- | --- |
| ELIGIBLE | Awaiting human review | Inspect the exact order and its handoff evidence. |
| REVIEW_REQUIRED | Awaiting cost-owner review | Read the financial reasons and retain the order reference for accountable review. |
| BLOCKED | Order rejected | Correct inaccurate input or seek the appropriate entitlement, ownership, budget, or quota decision. |

An eligible result does not approve spending. Repeated submission does not clear a cost review or change entitlement.

### Try the cost review path

Select **Review path — entitled, above delegated cost ceiling**. Check the values populated by that fixture, give the order a different name such as guide-demo-cost, and submit. Expect **Order requires financial review** and **Awaiting cost-owner review** in the queue. This path demonstrates where the request stops; the preview has no cost-owner approval action.

### Try a rejected request

Choose **Negative test — authenticated but not entitled**, then submit a distinctly named fictional order. Read the admission reasons. The **Negative test — entitled but quota exhausted** fixture demonstrates a different rejection. These labels describe synthetic scenarios, not your actual identity or access.

## 5 Work with multiple orders

Submit each application request with a distinct name. Open **Orders** or **Review Queue** and select **Refresh** when needed. Use the search field to narrow the visible products and orders. Clear it before concluding an order is missing.

Match the order name, application, provider, region, and digest before inspecting a record. Each order has its own admission outcome and review state. A cost review on one order does not resolve or approve another order.

The preview has no durable personal order history, authenticated reviewer assignment, or production queue service. Keep a record of the output you need before the temporary instance is restarted. Avoid repeated submissions while a response is still pending.

## 6 Inspect and retain the handoff

1. On the correct order card, select **Inspect governed handoff**.
2. Wait for **Exact downstream envelope** to finish loading both the handoff and issuance record.
3. Look for `issuanceVerified: true`, `integrity.verified: true`, `orderDigestMatches: true`, and `issuanceRecordValid: true`.
4. Confirm `computedDigest`, `embeddedDigest`, and `issuedDigest` agree.
5. Confirm the envelope's order ID and order digest match the order you selected. Read the admission decision and review state as well.
6. If retaining the evidence for an evaluation, copy the complete displayed JSON into a local text file. Preserve the handoff and verification record together without editing them.
7. Select **Close** to return to the queue.

The order digest identifies the submitted order. The handoff digest identifies the larger evidence envelope. They serve different purposes and do not need to equal one another.

The public preview inspected for this guide does not transmit the envelope to Forge or Console. Copying JSON is evidence retention, not delivery or approval. A separately configured connected evaluation must use its own accepted instructions and transport controls.

## 7 Troubleshooting

**No product is visible.** Clear the search and choose All. A provider filter can leave only future products visible.

**The form will not submit.** Complete every required field, use an available region, and check the acknowledgment. Preserve ownership values that match the selected evaluation identity.

**Admission is blocked.** Read the displayed reasons. Changing a team or cost center merely to bypass policy does not establish authorization. In the demonstration, return to a matching fixture and its expected values.

**An order is missing.** Clear the search, select Refresh, and check the name. If the service restarted, the temporary ledger may have been cleared. Recreate only the fictional exercise you still need.

**Verification fails or the handoff is unavailable.** Close the dialog, refresh the queue, and inspect the same order again. If the failure remains, retain the order ID and failure message for the platform owner. Do not edit the JSON to force a match.

**Submission remains pending.** Wait for the service response. Before resubmitting, refresh the queue to see whether the first attempt succeeded.

## 8 Completion and next steps

You have completed the current Storefront workflow when you can identify the submitted order, explain its admission result, locate its review state, and verify its handoff where available. Retain the order ID, input values, order digest, handoff, issuance record, and any review reason you need for the evaluation.

The next accountable decision belongs to the appropriate reviewer outside this public preview. There is no infrastructure endpoint or deployed resource to collect from this workflow.

## References

- [Storefront application and documentation](https://infrastructureproductworks-storefront-44yf.onrender.com/docs)
- [Storefront product overview](https://infrastructureproductworks.com/storefront/)


## Explore composed product costs and carry an estimate into funding

1. Open the [Storefront Product Cost Lab](https://infrastructureproductworks-storefront-44yf.onrender.com/#product-cost-lab), or in Northstar choose **Funding & Capacity → Product cost lab**. Backstage distribution 0.2.1 links to the same hosted calculator.
2. Choose **Cloud Foundation Environment** or **Data Platform Environment**. Both are fictional demo-1 definitions. Foundation includes a landing zone and workload runtime. Data Platform combines the landing zone with data storage, ingestion, processing and backup. Expand **Product dependencies and estimate assumptions** to see shared dependencies; repeated references do not create extra charges.
3. Choose **Create new foundation** for itemized network, identity and logging costs, or **Reuse existing foundation** and enter its monthly cost pool and this product's percentage. The remainder stays with other owners. Reuse is an allocation of existing cost, not new provider spending; suitability and capacity are assumptions in the demo.
4. Adjust monthly teams, runtime/processing instances, hours, data volume, egress, support, enablement and the independent management capacity assumption. Data Platform can include an optional analytics workspace. Selecting cross-region recovery intentionally exposes a missing sample price: the known subtotal stays visible, the complete total is unavailable and funding import is blocked.
5. Select **Calculate scenario** after changes. Default AWS Cloud Foundation shows **$7,290 quarterly cloud cost** and **$22,290 total funding**. Data Platform with a new foundation shows **$7,560 cloud / $22,560 funding**. Reusing a $300/month foundation at 25% yields **$7,335 cloud / $22,335 funding** for Data Platform. These are fictional USD calculations for October–December 2026, not provider quotes. The same configured product can be compared across fictional AWS, Azure and Google Cloud rates.
6. Select **Download scenario** and load the file in Northstar's lab. The receiver checks the exact v2 contract/fixture and product version, then recalculates the composition. Generic v1 files must be recreated. An incomplete scenario can be downloaded for planning, but cannot enter funding until required costs are known.
7. In Northstar choose **Morgan**, then **Add estimate to Epic ledger**. The complete estimate creates one `EP-DEMO-CLOUD-COST`, initially assigned 100% to O9. Inspect **Retained product estimate** in the ledger for the original components, quantities, rates, dependencies and assumptions. Changing the remaining forecast preserves the original estimate and displays the difference. Duplicate imports are blocked; this bounded demo supports one imported product estimate per workspace.
8. Actuals and commitments begin unavailable. Casey can load the fictional finance sample; leadership can rebalance allocations before independent review. Changes invalidate pending review. An estimate grants no financial approval, staffing feasibility, ordering or provisioning authority.

Data Platform is estimate-only; Azure is comparison-only. The released order contract is unchanged. These fixtures are illustrative compositions, not complete bills of services for real deployments. Tax, discounts, reservations and live billing are excluded. Reload/reset clears scenario and workflow history. Shared assets and validation fixtures keep the public demos and application reference aligned; real application product-definition and pricing adoption remain planned.

## Product lifecycle context

**Publish the experience and capture orders.** Storefront provides the customer ordering experience for approved offerings. A catalog entry or admitted request does not establish delivery, operational readiness, or destructive authority.

See the [Infrastructure Product Lifecycle](/operating-model/#product-lifecycle) for the target responsibilities across IPW and the [lifecycle roadmap requirements](/portfolio/#lifecycle-roadmap) for the remaining acceptance evidence. This context does not add actions or permissions to the current application procedure. Lifecycle context updated October 13, 2026; existing demonstration validation dates remain unchanged.
