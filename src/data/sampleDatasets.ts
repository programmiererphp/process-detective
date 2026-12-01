/**
 * Process Detective - Sample Datasets
 * Author: Oleg Khutoryansky (Göttingen)
 */

/**
 * Exact QA Benchmark Dataset specified in requirements:
 * Case A: Received 2026-01-01T08:00:00Z, Approval 10:00, Done 14:00 (6h)
 * Case B: Received 2026-01-01T08:00:00Z, Approval 12:00, Approval 13:00, Done 18:00 (10h)
 * Expected Metrics:
 * - 2 cases
 * - 7 events
 * - Mean case duration: 8h (8.0 hours)
 * - Median case duration: 8h (8.0 hours)
 * - Distinct variants: 2
 * - Cases with repeated activity: 1 (Case B has Approval repeated)
 */
export const QA_BENCHMARK_CSV = `Case_ID,Activity,Timestamp,Department
A,Received,2026-01-01T08:00:00Z,Sales
A,Approval,2026-01-01T10:00:00Z,Finance
A,Done,2026-01-01T14:00:00Z,Logistics
B,Received,2026-01-01T08:00:00Z,Sales
B,Approval,2026-01-01T12:00:00Z,Finance
B,Approval,2026-01-01T13:00:00Z,Finance
B,Done,2026-01-01T18:00:00Z,Logistics`;

/**
 * Realistic B2B Order-to-Cash Event Log (25 Cases, ~135 Events)
 * Includes:
 * - Happy paths (Received -> Verification -> Credit Check -> Approval -> Picking -> Invoicing -> Dispatched)
 * - Rework loops (Approval rejected -> Clarification -> Revision -> Re-Approval)
 * - Bottlenecks & delayed approvals
 * - Cross-department handovers (Sales, Risk & Finance, Operations, Fulfillment, Quality)
 */
export const REALISTIC_ORDER_LOG_CSV = `case_id;activity;timestamp;department
ORD-101;Order Received;2026-02-01T08:15:00Z;Sales
ORD-101;Data Verification;2026-02-01T09:30:00Z;Sales
ORD-101;Credit Check;2026-02-01T11:00:00Z;Finance
ORD-101;Manager Approval;2026-02-01T15:30:00Z;Finance
ORD-101;Picking & Packing;2026-02-02T08:30:00Z;Logistics
ORD-101;Invoice Issued;2026-02-02T10:00:00Z;Finance
ORD-101;Dispatched;2026-02-02T14:00:00Z;Logistics
ORD-102;Order Received;2026-02-01T08:45:00Z;Sales
ORD-102;Data Verification;2026-02-01T10:00:00Z;Sales
ORD-102;Credit Check;2026-02-01T11:45:00Z;Finance
ORD-102;Clarification Required;2026-02-01T13:30:00Z;Finance
ORD-102;Order Revision;2026-02-02T09:00:00Z;Sales
ORD-102;Credit Check;2026-02-02T10:30:00Z;Finance
ORD-102;Manager Approval;2026-02-02T16:00:00Z;Finance
ORD-102;Picking & Packing;2026-02-03T09:30:00Z;Logistics
ORD-102;Quality Inspection;2026-02-03T11:00:00Z;Quality
ORD-102;Invoice Issued;2026-02-03T13:30:00Z;Finance
ORD-102;Dispatched;2026-02-03T16:45:00Z;Logistics
ORD-103;Order Received;2026-02-01T09:00:00Z;Sales
ORD-103;Data Verification;2026-02-01T10:15:00Z;Sales
ORD-103;Credit Check;2026-02-01T11:30:00Z;Finance
ORD-103;Manager Approval;2026-02-01T17:00:00Z;Finance
ORD-103;Picking & Packing;2026-02-02T09:00:00Z;Logistics
ORD-103;Invoice Issued;2026-02-02T11:15:00Z;Finance
ORD-103;Dispatched;2026-02-02T15:30:00Z;Logistics
ORD-104;Order Received;2026-02-01T09:30:00Z;Sales
ORD-104;Data Verification;2026-02-01T11:00:00Z;Sales
ORD-104;Credit Check;2026-02-01T12:00:00Z;Finance
ORD-104;Manager Approval;2026-02-02T14:00:00Z;Finance
ORD-104;Manager Approval;2026-02-02T15:30:00Z;Finance
ORD-104;Picking & Packing;2026-02-03T08:30:00Z;Logistics
ORD-104;Invoice Issued;2026-02-03T10:15:00Z;Finance
ORD-104;Dispatched;2026-02-03T13:00:00Z;Logistics
ORD-105;Order Received;2026-02-01T10:00:00Z;Sales
ORD-105;Data Verification;2026-02-01T11:15:00Z;Sales
ORD-105;Credit Check;2026-02-01T12:45:00Z;Finance
ORD-105;Manager Approval;2026-02-01T16:30:00Z;Finance
ORD-105;Picking & Packing;2026-02-02T09:15:00Z;Logistics
ORD-105;Invoice Issued;2026-02-02T11:30:00Z;Finance
ORD-105;Dispatched;2026-02-02T14:45:00Z;Logistics
ORD-106;Order Received;2026-02-01T11:15:00Z;Sales
ORD-106;Data Verification;2026-02-01T13:00:00Z;Sales
ORD-106;Clarification Required;2026-02-01T14:30:00Z;Sales
ORD-106;Order Revision;2026-02-02T10:00:00Z;Sales
ORD-106;Data Verification;2026-02-02T11:30:00Z;Sales
ORD-106;Credit Check;2026-02-02T13:00:00Z;Finance
ORD-106;Manager Approval;2026-02-02T17:30:00Z;Finance
ORD-106;Picking & Packing;2026-02-03T10:00:00Z;Logistics
ORD-106;Invoice Issued;2026-02-03T12:00:00Z;Finance
ORD-106;Dispatched;2026-02-03T16:00:00Z;Logistics
ORD-107;Order Received;2026-02-01T13:00:00Z;Sales
ORD-107;Data Verification;2026-02-01T14:30:00Z;Sales
ORD-107;Credit Check;2026-02-01T16:00:00Z;Finance
ORD-107;Manager Approval;2026-02-02T11:00:00Z;Finance
ORD-107;Picking & Packing;2026-02-02T14:30:00Z;Logistics
ORD-107;Quality Inspection;2026-02-02T16:00:00Z;Quality
ORD-107;Invoice Issued;2026-02-03T09:00:00Z;Finance
ORD-107;Dispatched;2026-02-03T11:30:00Z;Logistics
ORD-108;Order Received;2026-02-01T14:00:00Z;Sales
ORD-108;Data Verification;2026-02-01T15:15:00Z;Sales
ORD-108;Credit Check;2026-02-01T16:45:00Z;Finance
ORD-108;Manager Approval;2026-02-02T10:30:00Z;Finance
ORD-108;Picking & Packing;2026-02-02T13:45:00Z;Logistics
ORD-108;Invoice Issued;2026-02-02T15:00:00Z;Finance
ORD-108;Dispatched;2026-02-03T08:30:00Z;Logistics
ORD-109;Order Received;2026-02-01T15:30:00Z;Sales
ORD-109;Data Verification;2026-02-02T08:30:00Z;Sales
ORD-109;Credit Check;2026-02-02T09:45:00Z;Finance
ORD-109;Manager Approval;2026-02-02T16:30:00Z;Finance
ORD-109;Picking & Packing;2026-02-03T09:00:00Z;Logistics
ORD-109;Invoice Issued;2026-02-03T11:00:00Z;Finance
ORD-109;Dispatched;2026-02-03T14:00:00Z;Logistics
ORD-110;Order Received;2026-02-02T08:00:00Z;Sales
ORD-110;Data Verification;2026-02-02T09:15:00Z;Sales
ORD-110;Credit Check;2026-02-02T10:30:00Z;Finance
ORD-110;Clarification Required;2026-02-02T12:00:00Z;Finance
ORD-110;Order Revision;2026-02-02T15:00:00Z;Sales
ORD-110;Manager Approval;2026-02-03T11:30:00Z;Finance
ORD-110;Picking & Packing;2026-02-03T14:00:00Z;Logistics
ORD-110;Invoice Issued;2026-02-03T16:00:00Z;Finance
ORD-110;Dispatched;2026-02-04T09:30:00Z;Logistics
ORD-111;Order Received;2026-02-02T08:30:00Z;Sales
ORD-111;Data Verification;2026-02-02T09:45:00Z;Sales
ORD-111;Credit Check;2026-02-02T11:00:00Z;Finance
ORD-111;Manager Approval;2026-02-02T15:00:00Z;Finance
ORD-111;Picking & Packing;2026-02-03T08:45:00Z;Logistics
ORD-111;Invoice Issued;2026-02-03T10:30:00Z;Finance
ORD-111;Dispatched;2026-02-03T14:15:00Z;Logistics
ORD-112;Order Received;2026-02-02T09:00:00Z;Sales
ORD-112;Data Verification;2026-02-02T10:30:00Z;Sales
ORD-112;Credit Check;2026-02-02T11:45:00Z;Finance
ORD-112;Manager Approval;2026-02-02T16:45:00Z;Finance
ORD-112;Picking & Packing;2026-02-03T09:30:00Z;Logistics
ORD-112;Invoice Issued;2026-02-03T11:30:00Z;Finance
ORD-112;Dispatched;2026-02-03T15:00:00Z;Logistics
ORD-113;Order Received;2026-02-02T09:45:00Z;Sales
ORD-113;Data Verification;2026-02-02T11:15:00Z;Sales
ORD-113;Credit Check;2026-02-02T13:30:00Z;Finance
ORD-113;Manager Approval;2026-02-03T10:00:00Z;Finance
ORD-113;Picking & Packing;2026-02-03T13:15:00Z;Logistics
ORD-113;Quality Inspection;2026-02-03T15:00:00Z;Quality
ORD-113;Invoice Issued;2026-02-04T09:15:00Z;Finance
ORD-113;Dispatched;2026-02-04T13:30:00Z;Logistics
ORD-114;Order Received;2026-02-02T10:15:00Z;Sales
ORD-114;Data Verification;2026-02-02T11:30:00Z;Sales
ORD-114;Credit Check;2026-02-02T14:00:00Z;Finance
ORD-114;Manager Approval;2026-02-02T17:00:00Z;Finance
ORD-114;Picking & Packing;2026-02-03T09:00:00Z;Logistics
ORD-114;Invoice Issued;2026-02-03T11:15:00Z;Finance
ORD-114;Dispatched;2026-02-03T14:45:00Z;Logistics
ORD-115;Order Received;2026-02-02T11:00:00Z;Sales
ORD-115;Data Verification;2026-02-02T13:00:00Z;Sales
ORD-115;Credit Check;2026-02-02T15:00:00Z;Finance
ORD-115;Manager Approval;2026-02-03T14:00:00Z;Finance
ORD-115;Picking & Packing;2026-02-04T08:30:00Z;Logistics
ORD-115;Invoice Issued;2026-02-04T10:45:00Z;Finance
ORD-115;Dispatched;2026-02-04T14:00:00Z;Logistics
ORD-116;Order Received;2026-02-02T13:30:00Z;Sales
ORD-116;Data Verification;2026-02-02T15:00:00Z;Sales
ORD-116;Clarification Required;2026-02-03T09:00:00Z;Finance
ORD-116;Order Revision;2026-02-03T11:30:00Z;Sales
ORD-116;Credit Check;2026-02-03T13:00:00Z;Finance
ORD-116;Manager Approval;2026-02-03T17:00:00Z;Finance
ORD-116;Picking & Packing;2026-02-04T09:00:00Z;Logistics
ORD-116;Invoice Issued;2026-02-04T11:00:00Z;Finance
ORD-116;Dispatched;2026-02-04T15:00:00Z;Logistics
ORD-117;Order Received;2026-02-02T14:15:00Z;Sales
ORD-117;Data Verification;2026-02-02T15:45:00Z;Sales
ORD-117;Credit Check;2026-02-03T09:15:00Z;Finance
ORD-117;Manager Approval;2026-02-03T14:30:00Z;Finance
ORD-117;Picking & Packing;2026-02-04T08:45:00Z;Logistics
ORD-117;Invoice Issued;2026-02-04T10:30:00Z;Finance
ORD-117;Dispatched;2026-02-04T13:45:00Z;Logistics
ORD-118;Order Received;2026-02-02T15:00:00Z;Sales
ORD-118;Data Verification;2026-02-03T08:30:00Z;Sales
ORD-118;Credit Check;2026-02-03T10:00:00Z;Finance
ORD-118;Manager Approval;2026-02-03T15:30:00Z;Finance
ORD-118;Picking & Packing;2026-02-04T09:30:00Z;Logistics
ORD-118;Invoice Issued;2026-02-04T11:45:00Z;Finance
ORD-118;Dispatched;2026-02-04T15:30:00Z;Logistics
ORD-119;Order Received;2026-02-03T08:15:00Z;Sales
ORD-119;Data Verification;2026-02-03T09:30:00Z;Sales
ORD-119;Credit Check;2026-02-03T11:00:00Z;Finance
ORD-119;Manager Approval;2026-02-03T14:45:00Z;Finance
ORD-119;Picking & Packing;2026-02-04T09:15:00Z;Logistics
ORD-119;Invoice Issued;2026-02-04T11:00:00Z;Finance
ORD-119;Dispatched;2026-02-04T14:30:00Z;Logistics
ORD-120;Order Received;2026-02-03T08:45:00Z;Sales
ORD-120;Data Verification;2026-02-03T10:00:00Z;Sales
ORD-120;Credit Check;2026-02-03T11:30:00Z;Finance
ORD-120;Manager Approval;2026-02-03T16:00:00Z;Finance
ORD-120;Picking & Packing;2026-02-04T10:00:00Z;Logistics
ORD-120;Quality Inspection;2026-02-04T11:30:00Z;Quality
ORD-120;Invoice Issued;2026-02-04T14:00:00Z;Finance
ORD-120;Dispatched;2026-02-04T16:30:00Z;Logistics
ORD-121;Order Received;2026-02-03T09:15:00Z;Sales
ORD-121;Data Verification;2026-02-03T10:45:00Z;Sales
ORD-121;Credit Check;2026-02-03T13:00:00Z;Finance
ORD-121;Clarification Required;2026-02-03T15:00:00Z;Finance
ORD-121;Order Revision;2026-02-04T09:00:00Z;Sales
ORD-121;Credit Check;2026-02-04T10:30:00Z;Finance
ORD-121;Manager Approval;2026-02-04T15:00:00Z;Finance
ORD-121;Picking & Packing;2026-02-05T08:30:00Z;Logistics
ORD-121;Invoice Issued;2026-02-05T10:15:00Z;Finance
ORD-121;Dispatched;2026-02-05T13:45:00Z;Logistics
ORD-122;Order Received;2026-02-03T10:00:00Z;Sales
ORD-122;Data Verification;2026-02-03T11:15:00Z;Sales
ORD-122;Credit Check;2026-02-03T14:00:00Z;Finance
ORD-122;Manager Approval;2026-02-03T17:30:00Z;Finance
ORD-122;Picking & Packing;2026-02-04T10:30:00Z;Logistics
ORD-122;Invoice Issued;2026-02-04T13:00:00Z;Finance
ORD-122;Dispatched;2026-02-04T16:00:00Z;Logistics
ORD-123;Order Received;2026-02-03T11:00:00Z;Sales
ORD-123;Data Verification;2026-02-03T12:30:00Z;Sales
ORD-123;Credit Check;2026-02-03T14:45:00Z;Finance
ORD-123;Manager Approval;2026-02-04T10:00:00Z;Finance
ORD-123;Picking & Packing;2026-02-04T13:30:00Z;Logistics
ORD-123;Invoice Issued;2026-02-04T15:15:00Z;Finance
ORD-123;Dispatched;2026-02-05T09:00:00Z;Logistics
ORD-124;Order Received;2026-02-03T13:00:00Z;Sales
ORD-124;Data Verification;2026-02-03T14:15:00Z;Sales
ORD-124;Credit Check;2026-02-03T15:45:00Z;Finance
ORD-124;Manager Approval;2026-02-04T11:30:00Z;Finance
ORD-124;Manager Approval;2026-02-04T14:00:00Z;Finance
ORD-124;Picking & Packing;2026-02-05T09:15:00Z;Logistics
ORD-124;Invoice Issued;2026-02-05T11:00:00Z;Finance
ORD-124;Dispatched;2026-02-05T14:30:00Z;Logistics
ORD-125;Order Received;2026-02-03T14:30:00Z;Sales
ORD-125;Data Verification;2026-02-03T16:00:00Z;Sales
ORD-125;Credit Check;2026-02-04T09:30:00Z;Finance
ORD-125;Manager Approval;2026-02-04T15:45:00Z;Finance
ORD-125;Picking & Packing;2026-02-05T09:45:00Z;Logistics
ORD-125;Invoice Issued;2026-02-05T11:30:00Z;Finance
ORD-125;Dispatched;2026-02-05T15:00:00Z;Logistics`;
