import fs from "fs/promises";
import path from "path";

export const DEFAULT_PRODUCT_API_URL =
  "https://alegralabs.com/hiren/kinhanglau/escript/service/mcp/product.php";

export const DEFAULT_PATIENT_API_URL =
  "https://alegralabs.com/hiren/kinhanglau/escript/service/mcp/patient.php";

export const DEFAULT_PRACTITIONER_API_URL =
  "https://alegralabs.com/hiren/kinhanglau/escript/service/mcp/practitioner.php";

export const DEFAULT_ORDER_API_URL =
  "https://alegralabs.com/hiren/kinhanglau/escript/service/mcp/order.php";

export const DEFAULT_BRAND_API_URL =
  "https://alegralabs.com/hiren/kinhanglau/escript/service/mcp/brand.php";

export const DEFAULT_FORMULA_API_URL =
  "https://alegralabs.com/hiren/kinhanglau/escript/service/mcp/formula.php";

export const DEFAULT_COUPON_API_URL =
  "https://alegralabs.com/hiren/kinhanglau/escript/service/mcp/coupon.php";

export const DEFAULT_SALES_REPORT_API_URL =
  "https://alegralabs.com/hiren/kinhanglau/escript/service/mcp/sales_report.php";

export const DEFAULT_ADMIN_REGISTRATION_API_URL =
  "https://alegralabs.com/hiren/kinhanglau/escript/service/mcp/registration.php";

const DEFAULT_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

// Structured data analyzed from https://kamwo.com/escript/index.html
export const KAMWO_ESCRIPT_PORTAL_DATA = {
  organization: "Kamwo Meridian Herbs",
  description:
    "Comprehensive Traditional Chinese Medicine (TCM) dispensary, herb pharmacy, and practitioner management platform.",
  headquarters: {
    address: "211 Grand Street, New York, NY 10013",
    phone: "(212) 966-6370",
    hours: "10:00 AM - 6:20 PM, 7 Days a Week",
  },
  portalServices: [
    {
      name: "Escript Practitioner Portal",
      url: "https://www.kamwo.com/escript/p-public.php",
      description:
        "Practitioner portal for custom herbal prescription ordering, patient formula management, and dispensary compounding.",
    },
    {
      name: "Kamwo TCM Herb Guide",
      url: "https://www.kamwo.com/escript/herbguide/herbs.html",
      description:
        "Comprehensive TCM herb compendium, singles, formulas, and mobile guide application.",
    },
    {
      name: "TCM Suite",
      url: "https://tcmsuite.com/",
      description:
        "TCM electronic medical records (EMR), practice management, and dispensary integration system.",
    },
    {
      name: "Kamwo Herbs Online",
      url: "https://kamwoherbs.com/",
      description:
        "Main website for educational resources, raw herbs, granules, and herbal supplies.",
    },
    {
      name: "Kamwo Store",
      url: "https://kamwostore.com/",
      description:
        "Direct retail store for herbal formulas, acupuncture supplies, and wellness products.",
    },
    {
      name: "AcuDirect Practitioner Directory",
      url: "https://www.acudirect.com/find-practitioner.php",
      description:
        "National directory to locate licensed acupuncturists and TCM practitioners.",
    },
  ],
  policies: {
    privacy: "https://kamwoherbs.com/privacy-policy",
    terms: "https://kamwoherbs.com/terms-and-conditions",
  },
};

export function getToolDefinitions() {
  return [
    {
      name: "get_kamwo_escript_info",
      description:
        "Returns structured information, contact info, hours, and service links analyzed from the Kamwo Escript portal (https://kamwo.com/escript/index.html).",
      inputSchema: {
        type: "object",
        properties: {
          section: {
            type: "string",
            description:
              "Optional filter: 'all', 'services', 'contact', or 'portals'",
            default: "all",
          },
        },
      },
    },
    {
      name: "search_kamwo_products",
      description:
        "Search and retrieve products from the Kamwo Meridian Herbs Escript catalog API (by keyword, name, productId, productKey, productLine, vendor, UPC, searchTagId, availability, sale, or free shipping status).",
      inputSchema: {
        type: "object",
        properties: {
          search: {
            type: "string",
            description:
              "Keyword search across name, productLine, shortDescription, product_key, UPC, and ingredients.",
          },
          name: {
            type: "string",
            description: "Filter by product name (partial match).",
          },
          productId: {
            type: "integer",
            description: "Exact numeric product ID.",
          },
          productKey: {
            type: "string",
            description: "Exact product key / SKU.",
          },
          productLine: {
            type: "string",
            description: "Filter by product line (partial match).",
          },
          vendor: {
            type: "string",
            description: "Filter by vendor (partial match).",
          },
          upc: {
            type: "string",
            description: "Exact UPC code.",
          },
          searchTagId: {
            type: "integer",
            description:
              "Filter by numeric searchTagId (brand, symptom, or pattern ID).",
          },
          isAvailable: {
            type: "string",
            enum: ["Y", "N", "all"],
            description: "Availability filter ('Y', 'N', or 'all'). Defaults to 'Y'.",
            default: "Y",
          },
          isPublicView: {
            type: "string",
            enum: ["Y", "N"],
            description: "Optional public visibility filter ('Y' or 'N').",
          },
          isSale: {
            type: "string",
            enum: ["Y", "N"],
            description: "Optional on-sale filter ('Y' or 'N').",
          },
          isFreeShip: {
            type: "string",
            enum: ["Y", "N"],
            description: "Optional free-shipping filter ('Y' or 'N').",
          },
          maxAccessLevel: {
            type: "integer",
            description: "Optional maximum access level.",
          },
          limit: {
            type: "integer",
            description: "Maximum number of products to return (1-100, default 20).",
            default: 20,
          },
          offset: {
            type: "integer",
            description: "Pagination offset (>= 0, default 0).",
            default: 0,
          },
          includeFullDetails: {
            type: "boolean",
            description:
              "When true, includes full HTML description and raw searchTags array. Defaults to false for concise output.",
            default: false,
          },
        },
      },
    },
    {
      name: "search_kamwo_patients",
      description:
        "Search and retrieve read-only patient records from the Kamwo Escript API. Requires at least one narrowing filter: userId, patientId, search, fname, lname, email, or phone.",
      inputSchema: {
        type: "object",
        properties: {
          userId: {
            type: "integer",
            description: "Practitioner/user ID that owns the patients.",
          },
          patientId: {
            type: "integer",
            description: "Exact positive integer patient ID.",
          },
          search: {
            type: "string",
            description:
              "Keyword search across firstName, lastName, full name, email, phone, and phone2.",
          },
          fname: {
            type: "string",
            description: "Filter by patient first name (partial match).",
          },
          lname: {
            type: "string",
            description: "Filter by patient last name (partial match).",
          },
          email: {
            type: "string",
            description: "Filter by email address (partial match).",
          },
          phone: {
            type: "string",
            description:
              "Filter by phone number (non-digits stripped; matches phone or phone2).",
          },
          patientType: {
            type: "string",
            description: "Optional filter by patientType (e.g. 'E-Script').",
          },
          isActive: {
            type: "string",
            enum: ["Y", "N", "all"],
            description: "Optional active status filter ('Y', 'N', or 'all').",
          },
          limit: {
            type: "integer",
            description: "Maximum number of patients to return (1-100, default 20).",
            default: 20,
          },
          offset: {
            type: "integer",
            description: "Pagination offset (>= 0, default 0).",
            default: 0,
          },
        },
      },
    },
    {
      name: "search_kamwo_practitioners",
      description:
        "Search and retrieve practitioners from the Kamwo Escript API (by userId, name, full name, logonId, email, phone, office city/state/country, status, or membership ID).",
      inputSchema: {
        type: "object",
        properties: {
          userId: {
            type: "integer",
            description: "Exact positive integer practitioner user ID.",
          },
          search: {
            type: "string",
            description:
              "Keyword search across firstName, lastName, full name, email, logonId, phone, phone1, and phone2.",
          },
          fname: {
            type: "string",
            description: "Filter by practitioner first name (partial match).",
          },
          lname: {
            type: "string",
            description: "Filter by practitioner last name (partial match).",
          },
          email: {
            type: "string",
            description: "Filter by email address (partial match).",
          },
          phone: {
            type: "string",
            description:
              "Filter by phone number (non-digits stripped; matches phone, phone1, or phone2).",
          },
          status: {
            type: "string",
            description:
              "Practitioner status filter (e.g. 'active', 'inactive', or 'all'). Defaults to 'active'.",
            default: "active",
          },
          officeCity: {
            type: "string",
            description: "Filter by office city (partial match).",
          },
          officeState: {
            type: "string",
            description: "Filter by office state (exact match).",
          },
          officeCountry: {
            type: "string",
            description: "Filter by office country (exact match).",
          },
          userMembershipId: {
            type: "integer",
            description: "Filter by positive integer membership ID.",
          },
          limit: {
            type: "integer",
            description:
              "Maximum number of practitioners to return (1-100, default 20).",
            default: 20,
          },
          offset: {
            type: "integer",
            description: "Pagination offset (>= 0, default 0).",
            default: 0,
          },
        },
      },
    },
    {
      name: "search_kamwo_orders",
      description:
        "Search and retrieve read-only orders (with tracking numbers and optional line items) from the Kamwo Escript API. Supports fetching the latest N orders via limit (e.g. last 10 or 20 orders), relative date filters (lastDays, datePreset such as last_30_days or last_month), and filtering by patientName, patientId, practitionerName, practitionerId/userId, storeOrderId, trackingNumber, shipper, isBackorder, productId, productName, or status.",
      inputSchema: {
        type: "object",
        properties: {
          userId: {
            type: "integer",
            description:
              "Practitioner/user ID for the order (same as practitionerId).",
          },
          practitionerId: {
            type: "integer",
            description:
              "Practitioner/user ID for the order (alias for userId).",
          },
          practitionerName: {
            type: "string",
            description:
              "Filter by practitioner name (matches first name, last name, 'First Last', or 'Last, First').",
          },
          patientId: {
            type: "integer",
            description: "Patient ID for the order.",
          },
          patientName: {
            type: "string",
            description:
              "Filter by patient name (matches first name, last name, 'First Last', or 'Last, First').",
          },
          storeOrderId: {
            type: "integer",
            description: "Exact store order ID.",
          },
          search: {
            type: "string",
            description:
              "Keyword search across storeOrderId, patient/practitioner names ('First Last' and 'Last, First'), patient email/phone, and tracking number.",
          },
          statusFilter: {
            type: "string",
            enum: [
              "open",
              "hold",
              "pickup",
              "pickup_ship",
              "complete",
              "completed",
              "submit",
              "submitted",
              "process",
              "processing",
              "cancel",
              "cancelled",
              "canceled",
              "email",
              "all",
            ],
            description: "Optional high-level order status filter.",
          },
          status: {
            type: "string",
            description:
              "Optional exact raw order status (used when statusFilter is omitted or 'all').",
          },
          checkoutType: {
            type: "string",
            description:
              "Optional checkout type filter (e.g. 'patient' or 'practitioner').",
          },
          lastDays: {
            type: "integer",
            description:
              "Filter orders submitted within the last N days (e.g. 7, 30, 90). Ignored if beginDate/endDate are set.",
          },
          datePreset: {
            type: "string",
            enum: [
              "today",
              "yesterday",
              "last_7_days",
              "last_30_days",
              "last_90_days",
              "this_week",
              "last_week",
              "this_month",
              "last_month",
              "this_year",
              "last_year",
            ],
            description:
              "Relative date range preset (e.g. 'last_30_days', 'last_month', 'today'). Ignored if beginDate/endDate or lastDays are set.",
          },
          beginDate: {
            type: "string",
            description:
              "Start orderSubmitDate (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS).",
          },
          endDate: {
            type: "string",
            description:
              "End orderSubmitDate (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS).",
          },
          trackingNumber: {
            type: "string",
            description:
              "Filter by carrier tracking number (partial match across shipperTrackingId and packageTracking).",
          },
          shipper: {
            type: "string",
            description:
              "Filter by shipper/carrier name (partial match, e.g. 'UPS', 'USPS', 'FedEx').",
          },
          isBackorder: {
            type: "string",
            enum: ["Y", "N"],
            description: "Optional backorder filter ('Y' or 'N').",
          },
          productId: {
            type: "integer",
            description: "Filter orders containing a specific productId.",
          },
          productName: {
            type: "string",
            description:
              "Filter orders containing an item matching product name, product_key, or scriptReferenceName.",
          },
          sortOrder: {
            type: "string",
            enum: ["desc", "asc"],
            description:
              "Sort order by submission date ('desc' newest first, 'asc' oldest first). Defaults to 'desc'.",
            default: "desc",
          },
          includeItems: {
            type: "boolean",
            description:
              "Include line items array on each order (default true; set false for lighter summaries).",
            default: true,
          },
          limit: {
            type: "integer",
            description:
              "Maximum number of orders to return (1-100, default 20; use e.g. 10 or 20 for latest orders).",
            default: 20,
          },
          offset: {
            type: "integer",
            description: "Pagination offset (>= 0, default 0).",
            default: 0,
          },
        },
      },
    },
    {
      name: "get_kamwo_brands",
      description:
        "Retrieve and search brands (searchTagTypeId = 3) from the Kamwo Escript API (by brandId/searchTagId, name, search keyword, media flags hasImage/hasBanner/hasVideo, sorting, and pagination).",
      inputSchema: {
        type: "object",
        properties: {
          brandId: {
            type: "integer",
            description: "Exact positive integer brand ID (same as searchTagId).",
          },
          searchTagId: {
            type: "integer",
            description: "Exact positive integer searchTagId (alias for brandId).",
          },
          name: {
            type: "string",
            description: "Filter by brand name (partial match).",
          },
          search: {
            type: "string",
            description: "Keyword search across brand name and description.",
          },
          hasImage: {
            type: "string",
            enum: ["Y", "N"],
            description: "Optional filter for whether a brand imageUrl is set ('Y' or 'N').",
          },
          hasBanner: {
            type: "string",
            enum: ["Y", "N"],
            description: "Optional filter for whether a brand bannerUrl is set ('Y' or 'N').",
          },
          hasVideo: {
            type: "string",
            enum: ["Y", "N"],
            description: "Optional filter for whether a brand videoUrl is set ('Y' or 'N').",
          },
          sortBy: {
            type: "string",
            enum: ["name", "searchTagId"],
            description: "Sort field ('name' or 'searchTagId'). Defaults to 'name'.",
            default: "name",
          },
          sortOrder: {
            type: "string",
            enum: ["asc", "desc"],
            description: "Sort direction ('asc' or 'desc'). Defaults to 'asc'.",
            default: "asc",
          },
          limit: {
            type: "integer",
            description: "Maximum number of brands to return (1-100, default 20).",
            default: 20,
          },
          offset: {
            type: "integer",
            description: "Pagination offset (>= 0, default 0).",
            default: 0,
          },
        },
      },
    },
    {
      name: "get_kamwo_formulas",
      description:
        "Retrieve and search practitioner formula templates (and their herb ingredients in grams) from the Kamwo Escript API (by formulaId, userId/practitionerId, practitionerName, formula name, ingredientName/herb, ingredientId, or keyword search).",
      inputSchema: {
        type: "object",
        properties: {
          formulaId: {
            type: "integer",
            description: "Exact positive integer formula ID.",
          },
          userId: {
            type: "integer",
            description: "Practitioner/user ID that owns the formula template.",
          },
          practitionerId: {
            type: "integer",
            description: "Practitioner/user ID (alias for userId).",
          },
          practitionerName: {
            type: "string",
            description:
              "Filter by practitioner name (matches first name, last name, 'First Last', or 'Last, First').",
          },
          name: {
            type: "string",
            description: "Filter by formula template name (partial match).",
          },
          ingredientName: {
            type: "string",
            description:
              "Filter formulas containing an ingredient/herb matching this name (partial match).",
          },
          ingredientId: {
            type: "integer",
            description:
              "Filter formulas containing a specific positive integer ingredientId.",
          },
          search: {
            type: "string",
            description:
              "Keyword search across formulaId, formulaName, description, practitioner name, and ingredient names.",
          },
          includeIngredients: {
            type: "boolean",
            description:
              "Include ordered ingredients array, ingredientCount, and totalGrams on each formula (default true; set false for lighter summaries).",
            default: true,
          },
          sortBy: {
            type: "string",
            enum: ["formulaName", "formulaId"],
            description:
              "Sort field ('formulaName' or 'formulaId'). Defaults to 'formulaName'.",
            default: "formulaName",
          },
          sortOrder: {
            type: "string",
            enum: ["asc", "desc"],
            description: "Sort direction ('asc' or 'desc'). Defaults to 'asc'.",
            default: "asc",
          },
          limit: {
            type: "integer",
            description: "Maximum number of formulas to return (1-100, default 20).",
            default: 20,
          },
          offset: {
            type: "integer",
            description: "Pagination offset (>= 0, default 0).",
            default: 0,
          },
        },
      },
    },
    {
      name: "get_kamwo_coupons",
      description:
        "Retrieve and search coupons and bulk discounts (with assigned search tags and user memberships) from the Kamwo Escript API (by couponId, name/couponName, description, search, couponType, isActive, discountType, minMaxType, currentlyValid, searchTagId, or userMembershipId).",
      inputSchema: {
        type: "object",
        properties: {
          couponId: {
            type: "integer",
            description: "Exact positive integer coupon ID.",
          },
          name: {
            type: "string",
            description: "Filter by coupon name/code (partial match).",
          },
          description: {
            type: "string",
            description: "Filter by coupon description (partial match).",
          },
          search: {
            type: "string",
            description:
              "Keyword search across couponId, couponName, and description.",
          },
          couponType: {
            type: "string",
            description:
              "Filter by couponType (e.g. 'bulkDiscount', 'couponByProducts', 'coupon', or 'all').",
          },
          isActive: {
            type: "string",
            enum: ["Y", "N", "all"],
            description:
              "Active status filter ('Y', 'N', or 'all'). Defaults to 'Y'.",
            default: "Y",
          },
          discountType: {
            type: "string",
            enum: ["dollar", "percent"],
            description: "Optional discount type filter ('dollar' or 'percent').",
          },
          minMaxType: {
            type: "string",
            enum: ["dollar", "quantity"],
            description: "Optional min/max type filter ('dollar' or 'quantity').",
          },
          currentlyValid: {
            type: "boolean",
            description:
              "When true, returns only active coupons whose startDate..endDate covers today.",
          },
          searchTagId: {
            type: "integer",
            description:
              "Filter coupons assigned to a specific searchTagId (from kpo.couponsearchtag).",
          },
          userMembershipId: {
            type: "integer",
            description:
              "Filter coupons assigned to a specific userMembershipId (from kpo.couponmembership).",
          },
          includeRelations: {
            type: "boolean",
            description:
              "Include assigned searchTags and memberships arrays on each coupon (default true).",
            default: true,
          },
          sortBy: {
            type: "string",
            enum: ["couponName", "couponId", "startDate", "endDate"],
            description:
              "Sort field ('couponName', 'couponId', 'startDate', or 'endDate'). Defaults to 'couponName'.",
            default: "couponName",
          },
          sortOrder: {
            type: "string",
            enum: ["asc", "desc"],
            description: "Sort direction ('asc' or 'desc'). Defaults to 'asc'.",
            default: "asc",
          },
          limit: {
            type: "integer",
            description: "Maximum number of coupons to return (1-100, default 20).",
            default: 20,
          },
          offset: {
            type: "integer",
            description: "Pagination offset (>= 0, default 0).",
            default: 0,
          },
        },
      },
    },
    {
      name: "get_kamwo_sales_report",
      description:
        "Generate an aggregated Kamwo sales order report from live kpo.storeorder data with KPI summary, grouped breakdown, and chart-ready datasets + Mermaid/text charts for immediate visualization. Does NOT require a practitioner session.",
      inputSchema: {
        type: "object",
        properties: {
          groupBy: {
            type: "string",
            enum: [
              "day",
              "week",
              "month",
              "year",
              "status",
              "checkoutType",
              "practitioner",
              "product",
              "shipper",
            ],
            description:
              "Dimension to group sales by ('day', 'week', 'month', 'year', 'status', 'checkoutType', 'practitioner', 'product', or 'shipper'). Defaults to 'day'.",
            default: "day",
          },
          metric: {
            type: "string",
            enum: [
              "totalSales",
              "orderCount",
              "orderPrice",
              "orderRetainer",
              "shipPrice",
              "orderTax",
              "averageOrderValue",
            ],
            description:
              "Primary metric for ranking and chart plotting ('totalSales', 'orderCount', 'orderPrice', 'orderRetainer', 'shipPrice', 'orderTax', 'averageOrderValue'). Defaults to 'totalSales'.",
            default: "totalSales",
          },
          chartType: {
            type: "string",
            enum: ["bar", "line", "bar_and_line"],
            description:
              "Preferred chart visualization type ('bar', 'line', or 'bar_and_line'). Defaults to 'bar'.",
            default: "bar",
          },
          includeChart: {
            type: "boolean",
            description:
              "When true (default), includes a formatted Mermaid xychart-beta diagram and ASCII bar chart alongside the structured JSON dataset.",
            default: true,
          },
          datePreset: {
            type: "string",
            enum: [
              "today",
              "yesterday",
              "last_7_days",
              "last_30_days",
              "last_90_days",
              "this_week",
              "last_week",
              "this_month",
              "last_month",
              "this_year",
              "last_year",
              "all",
            ],
            description:
              "Relative date range preset (defaults to 'last_30_days'; use 'all' for full history). Ignored if beginDate/endDate or lastDays is specified.",
            default: "last_30_days",
          },
          lastDays: {
            type: "integer",
            description:
              "Filter orders submitted in the last N days (e.g. 7, 14, 30, 60).",
          },
          beginDate: {
            type: "string",
            description:
              "Filter orders submitted on/after this date (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS).",
          },
          endDate: {
            type: "string",
            description:
              "Filter orders submitted on/before this date (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS).",
          },
          userId: {
            type: "integer",
            description: "Filter report by practitioner userId.",
          },
          practitionerId: {
            type: "integer",
            description: "Alias for userId.",
          },
          practitionerName: {
            type: "string",
            description:
              "Partial practitioner first/last name filter (case-insensitive).",
          },
          patientId: {
            type: "integer",
            description: "Filter report by patientId.",
          },
          patientName: {
            type: "string",
            description:
              "Partial patient first/last name filter (case-insensitive).",
          },
          statusFilter: {
            type: "string",
            enum: [
              "open",
              "submit",
              "process",
              "pickup",
              "complete",
              "hold",
              "cancelled",
              "email",
              "all",
            ],
            description:
              "High-level status filter ('open', 'submit', 'process', 'pickup', 'complete', 'hold', 'cancelled', 'email', 'all').",
          },
          status: {
            type: "string",
            description:
              "Exact raw order status ('submit', 'email', 'process', 'pickup_ship', 'complete', 'hold', 'cancel', 'expired_paid', or 'all').",
          },
          includeCancelled: {
            type: "boolean",
            description:
              "Include cancelled and expired_paid orders when no explicit status/statusFilter is given (default false).",
            default: false,
          },
          checkoutType: {
            type: "string",
            enum: ["patient", "retainer", "practitioner"],
            description:
              "Filter by checkout type ('patient', 'retainer', or 'practitioner').",
          },
          shipper: {
            type: "string",
            description: "Partial shipping carrier match.",
          },
          isBackorder: {
            type: "string",
            enum: ["Y", "N"],
            description: "Filter backorder flag ('Y' or 'N').",
          },
          limit: {
            type: "integer",
            description:
              "Maximum number of grouped buckets/series points to return (1-100, default 31).",
            default: 31,
          },
        },
      },
    },
    {
      name: "get_kamwo_admin_registration",
      description:
        "Retrieve pending or historical Kamwo Escript practitioner/student registration applications from kpo.registration (list view + full approval detail by registrationId). Does NOT require an admin PHP session.",
      inputSchema: {
        type: "object",
        properties: {
          registrationId: {
            type: "integer",
            description:
              "Exact registration ID to retrieve full applicant, licensing/student, office address, and note details (like registration-approval.php?registrationId=?).",
          },
          status: {
            type: "string",
            enum: ["new", "approved", "rejected", "duplicate", "all"],
            description:
              "Filter by registration status ('new', 'approved', 'rejected', 'duplicate', 'all'). Defaults to 'new' for list queries, or 'all' when registrationId is specified.",
          },
          search: {
            type: "string",
            description:
              "Search across firstName, lastName, full name, email, phone, company, licenseNumber, schoolName, or registrationId.",
          },
          firstName: {
            type: "string",
            description: "Partial applicant first name filter.",
          },
          lastName: {
            type: "string",
            description: "Partial applicant last name filter.",
          },
          email: {
            type: "string",
            description: "Partial applicant email filter.",
          },
          phone: {
            type: "string",
            description: "Partial phone match across phone1/phone2.",
          },
          userType: {
            type: "string",
            description:
              "Exact user type filter (e.g. 'student', 'acupuncturist', etc.).",
          },
          profession: {
            type: "string",
            description: "Partial profession filter.",
          },
          licenseNumber: {
            type: "string",
            description: "Partial practitioner license number filter.",
          },
          issuingState: {
            type: "string",
            description: "2-letter license issuing state code (e.g. 'NY', 'CA').",
          },
          state: {
            type: "string",
            description: "2-letter office state code (e.g. 'NY', 'CA').",
          },
          schoolName: {
            type: "string",
            description: "Partial school name filter (for student registrations).",
          },
          npi: {
            type: "string",
            description: "Partial NPI filter.",
          },
          hasNote: {
            type: "string",
            enum: ["Y", "N"],
            description: "Filter registrations that have an admin note ('Y' or 'N').",
          },
          sortBy: {
            type: "string",
            enum: [
              "registrationId",
              "firstName",
              "lastName",
              "email",
              "userType",
              "status",
              "schoolName",
            ],
            description: "Sort field (default 'registrationId').",
            default: "registrationId",
          },
          sortOrder: {
            type: "string",
            enum: ["asc", "desc"],
            description: "Sort direction ('asc' or 'desc'). Defaults to 'desc'.",
            default: "desc",
          },
          limit: {
            type: "integer",
            description: "Maximum number of registrations to return (1-100, default 20).",
            default: 20,
          },
          offset: {
            type: "integer",
            description: "Pagination offset (>= 0, default 0).",
            default: 0,
          },
        },
      },
    },
    {
      name: "fetch_kamwo_page",
      description:
        "Fetches live HTML content from a Kamwo Escript URL (e.g. index.html, p-public.php, herbguide) and saves it to disk.",
      inputSchema: {
        type: "object",
        properties: {
          url: {
            type: "string",
            description:
              "Target URL to fetch (defaults to 'https://kamwo.com/escript/index.html')",
            default: "https://kamwo.com/escript/index.html",
          },
          filename: {
            type: "string",
            description:
              "Filename to save as (defaults to 'kamwo_escript.html')",
            default: "kamwo_escript.html",
          },
        },
      },
    },
    {
      name: "fetch_google_html",
      description:
        "Legacy tool: Connects to google.com, fetches HTML source, and stores it in output directory.",
      inputSchema: {
        type: "object",
        properties: {
          filename: {
            type: "string",
            description: "Optional output filename",
            default: "google.html",
          },
          url: {
            type: "string",
            description: "Optional URL to fetch",
            default: "https://www.google.com",
          },
        },
      },
    },
  ];
}

function clampInt(value, fallback, min, max) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  const intVal = Math.trunc(num);
  if (max !== undefined && intVal > max) {
    return max;
  }
  return intVal < min ? min : intVal;
}

function hasAnyFilterValue(values) {
  return values.some(
    (v) => v !== undefined && v !== null && String(v).trim() !== ""
  );
}

function resolveApiToken(config = {}) {
  return (
    config.adminRegistrationApiToken ||
    config.salesReportApiToken ||
    config.couponApiToken ||
    config.formulaApiToken ||
    config.brandApiToken ||
    config.orderApiToken ||
    config.practitionerApiToken ||
    config.patientApiToken ||
    config.productApiToken ||
    process.env.KAMWO_ADMIN_REGISTRATION_API_TOKEN ||
    process.env.KAMWO_SALES_REPORT_API_TOKEN ||
    process.env.KAMWO_COUPON_API_TOKEN ||
    process.env.KAMWO_FORMULA_API_TOKEN ||
    process.env.KAMWO_BRAND_API_TOKEN ||
    process.env.KAMWO_ORDER_API_TOKEN ||
    process.env.KAMWO_PRACTITIONER_API_TOKEN ||
    process.env.KAMWO_PATIENT_API_TOKEN ||
    process.env.KAMWO_PRODUCT_API_TOKEN ||
    process.env.MCP_API_KEY ||
    ""
  ).trim();
}

function buildApiUrl(baseUrl, paramMappings, limit, offset) {
  const url = new URL(baseUrl);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("offset", String(offset));

  for (const [key, val] of paramMappings) {
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      url.searchParams.set(key, String(val).trim());
    }
  }
  return url;
}

async function fetchKamwoApiJson(url, apiToken, config, actionLabel) {
  const log = config.log || ((msg) => console.error(`[mcp01] ${msg}`));
  log(`${actionLabel}: ${url.toString()}`);

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
      "User-Agent": DEFAULT_USER_AGENT,
      Authorization: `Bearer ${apiToken}`,
      "X-MCP-Token": apiToken,
    },
    signal: AbortSignal.timeout(30000),
  });

  const rawText = await response.text();
  let payload;
  try {
    payload = JSON.parse(rawText);
  } catch {
    throw new Error(
      `Unexpected non-JSON response (HTTP ${response.status}): ${rawText.slice(0, 200)}`
    );
  }

  if (!response.ok || payload.status !== "success") {
    throw new Error(
      payload?.message ||
        `HTTP ${response.status} ${response.statusText} from Kamwo API`
    );
  }

  return payload;
}

function formatProduct(product, includeFullDetails) {
  if (includeFullDetails) {
    return product;
  }

  const tags = Array.isArray(product.searchTags) ? product.searchTags : [];
  const brands = tags
    .filter((t) => t.type === "brand")
    .map((t) => t.name);
  const dosageForms = tags
    .filter((t) => t.type === "dosageForm")
    .map((t) => t.name);

  return {
    productId: product.productId,
    name: product.name,
    product_key: product.product_key,
    productLine: product.productLine,
    vendor: product.vendor,
    upc: product.upc,
    pricePatient: product.pricePatient,
    pricePractitioner: product.pricePractitioner,
    priceRetainer: product.priceRetainer,
    isAvailable: product.isAvailable,
    isPublicView: product.isPublicView,
    isSale: product.isSale,
    isFreeShip: product.isFreeShip,
    shortDescription: product.shortDescription,
    treatmentPrinciple: product.treatmentPrinciple,
    indications: product.indications,
    contraIndication: product.contraIndication,
    ingredients: product.ingredients,
    brands,
    dosageForms,
    allergens: (product.allergens || []).map((a) => a.name),
    sxAndDisorders: (product.sxAndDisorders || []).map((s) => s.name),
    patterns: (product.patterns || []).map((p) => p.name),
    bigImageUrl: product.bigImageUrl,
  };
}

async function runKamwoListQuery({
  apiUrl,
  paramMappings,
  args = {},
  config = {},
  toolName,
  actionLabel,
  resultKey,
  transformItem,
}) {
  const apiToken = resolveApiToken(config);

  if (!apiToken) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: "Missing API token: set KAMWO_PRODUCT_API_TOKEN or MCP_API_KEY.",
        },
      ],
    };
  }

  const limit = clampInt(args.limit, 20, 1, 100);
  const offset = clampInt(args.offset, 0, 0);
  const url = buildApiUrl(apiUrl, paramMappings, limit, offset);
  const logError =
    config.logError || ((msg, err) => console.error(`[mcp01] ${msg}`, err));

  try {
    const payload = await fetchKamwoApiJson(url, apiToken, config, actionLabel);
    const rawItems = Array.isArray(payload[resultKey]) ? payload[resultKey] : [];
    const items = transformItem ? rawItems.map(transformItem) : rawItems;

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              status: payload.status,
              message: payload.message,
              count: payload.count ?? items.length,
              limit: payload.limit ?? limit,
              offset: payload.offset ?? offset,
              [resultKey]: items,
            },
            null,
            2
          ),
        },
      ],
    };
  } catch (err) {
    logError(`Failed in ${toolName}`, err.message);
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Failed in ${toolName}: ${err.message}`,
        },
      ],
    };
  }
}

async function handleSearchKamwoProducts(args = {}, config = {}) {
  const apiUrl =
    config.productApiUrl ||
    process.env.KAMWO_PRODUCT_API_URL ||
    DEFAULT_PRODUCT_API_URL;
  const includeFullDetails = Boolean(args.includeFullDetails);

  return runKamwoListQuery({
    apiUrl,
    paramMappings: [
      ["search", args.search],
      ["name", args.name],
      ["productId", args.productId],
      ["product_key", args.productKey],
      ["productLine", args.productLine],
      ["vendor", args.vendor],
      ["upc", args.upc],
      ["searchTagId", args.searchTagId],
      ["isAvailable", args.isAvailable],
      ["isPublicView", args.isPublicView],
      ["isSale", args.isSale],
      ["isFreeShip", args.isFreeShip],
      ["maxAccessLevel", args.maxAccessLevel],
    ],
    args,
    config,
    toolName: "search_kamwo_products",
    actionLabel: "Searching Kamwo products",
    resultKey: "products",
    transformItem: (p) => formatProduct(p, includeFullDetails),
  });
}

async function handleSearchKamwoPatients(args = {}, config = {}) {
  const hasFilter = hasAnyFilterValue([
    args.userId,
    args.patientId,
    args.search,
    args.fname,
    args.lname,
    args.email,
    args.phone,
  ]);

  if (!hasFilter) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: "At least one filter is required (userId, patientId, search, fname, lname, email, or phone).",
        },
      ],
    };
  }

  const apiUrl =
    config.patientApiUrl ||
    process.env.KAMWO_PATIENT_API_URL ||
    DEFAULT_PATIENT_API_URL;

  return runKamwoListQuery({
    apiUrl,
    paramMappings: [
      ["userId", args.userId],
      ["patientId", args.patientId],
      ["search", args.search],
      ["fname", args.fname],
      ["lname", args.lname],
      ["email", args.email],
      ["phone", args.phone],
      ["patientType", args.patientType],
      ["isActive", args.isActive],
    ],
    args,
    config,
    toolName: "search_kamwo_patients",
    actionLabel: "Searching Kamwo patients",
    resultKey: "patients",
  });
}

async function handleSearchKamwoPractitioners(args = {}, config = {}) {
  const apiUrl =
    config.practitionerApiUrl ||
    process.env.KAMWO_PRACTITIONER_API_URL ||
    DEFAULT_PRACTITIONER_API_URL;

  return runKamwoListQuery({
    apiUrl,
    paramMappings: [
      ["userId", args.userId],
      ["search", args.search],
      ["fname", args.fname],
      ["lname", args.lname],
      ["email", args.email],
      ["phone", args.phone],
      ["status", args.status],
      ["officeCity", args.officeCity],
      ["officeState", args.officeState],
      ["officeCountry", args.officeCountry],
      ["userMembershipId", args.userMembershipId],
    ],
    args,
    config,
    toolName: "search_kamwo_practitioners",
    actionLabel: "Searching Kamwo practitioners",
    resultKey: "practitioners",
  });
}

async function handleSearchKamwoOrders(args = {}, config = {}) {
  const apiUrl =
    config.orderApiUrl ||
    process.env.KAMWO_ORDER_API_URL ||
    DEFAULT_ORDER_API_URL;

  const includeItems =
    args.includeItems === undefined
      ? undefined
      : String(Boolean(args.includeItems));

  return runKamwoListQuery({
    apiUrl,
    paramMappings: [
      ["userId", args.userId ?? args.practitionerId],
      ["patientId", args.patientId],
      ["patientName", args.patientName],
      ["practitionerName", args.practitionerName],
      ["storeOrderId", args.storeOrderId],
      ["search", args.search],
      ["statusFilter", args.statusFilter],
      ["status", args.status],
      ["checkoutType", args.checkoutType],
      ["lastDays", args.lastDays],
      ["datePreset", args.datePreset],
      ["beginDate", args.beginDate],
      ["endDate", args.endDate],
      ["trackingNumber", args.trackingNumber],
      ["shipper", args.shipper],
      ["isBackorder", args.isBackorder],
      ["productId", args.productId],
      ["productName", args.productName],
      ["sortOrder", args.sortOrder],
      ["includeItems", includeItems],
    ],
    args,
    config,
    toolName: "search_kamwo_orders",
    actionLabel: "Searching Kamwo orders",
    resultKey: "orders",
  });
}

async function handleGetKamwoBrands(args = {}, config = {}) {
  const apiUrl =
    config.brandApiUrl ||
    process.env.KAMWO_BRAND_API_URL ||
    DEFAULT_BRAND_API_URL;

  return runKamwoListQuery({
    apiUrl,
    paramMappings: [
      ["brandId", args.brandId ?? args.searchTagId],
      ["name", args.name],
      ["search", args.search],
      ["hasImage", args.hasImage],
      ["hasBanner", args.hasBanner],
      ["hasVideo", args.hasVideo],
      ["sortBy", args.sortBy],
      ["sortOrder", args.sortOrder],
    ],
    args,
    config,
    toolName: "get_kamwo_brands",
    actionLabel: "Retrieving Kamwo brands",
    resultKey: "brands",
  });
}

async function handleGetKamwoFormulas(args = {}, config = {}) {
  const apiUrl =
    config.formulaApiUrl ||
    process.env.KAMWO_FORMULA_API_URL ||
    DEFAULT_FORMULA_API_URL;

  const includeIngredients =
    args.includeIngredients === undefined
      ? undefined
      : String(Boolean(args.includeIngredients));

  return runKamwoListQuery({
    apiUrl,
    paramMappings: [
      ["formulaId", args.formulaId],
      ["userId", args.userId ?? args.practitionerId],
      ["practitionerName", args.practitionerName],
      ["name", args.name],
      ["ingredientName", args.ingredientName],
      ["ingredientId", args.ingredientId],
      ["search", args.search],
      ["includeIngredients", includeIngredients],
      ["sortBy", args.sortBy],
      ["sortOrder", args.sortOrder],
    ],
    args,
    config,
    toolName: "get_kamwo_formulas",
    actionLabel: "Retrieving Kamwo formulas",
    resultKey: "formulas",
  });
}

async function handleGetKamwoCoupons(args = {}, config = {}) {
  const apiUrl =
    config.couponApiUrl ||
    process.env.KAMWO_COUPON_API_URL ||
    DEFAULT_COUPON_API_URL;

  const currentlyValid =
    args.currentlyValid === undefined
      ? undefined
      : String(Boolean(args.currentlyValid));

  const includeRelations =
    args.includeRelations === undefined
      ? undefined
      : String(Boolean(args.includeRelations));

  return runKamwoListQuery({
    apiUrl,
    paramMappings: [
      ["couponId", args.couponId],
      ["name", args.name],
      ["description", args.description],
      ["search", args.search],
      ["couponType", args.couponType],
      ["isActive", args.isActive],
      ["discountType", args.discountType],
      ["minMaxType", args.minMaxType],
      ["currentlyValid", currentlyValid],
      ["searchTagId", args.searchTagId],
      ["userMembershipId", args.userMembershipId],
      ["includeRelations", includeRelations],
      ["sortBy", args.sortBy],
      ["sortOrder", args.sortOrder],
    ],
    args,
    config,
    toolName: "get_kamwo_coupons",
    actionLabel: "Retrieving Kamwo coupons",
    resultKey: "coupons",
  });
}

function sanitizeChartText(text, maxLen = 40) {
  return String(text ?? "")
    .replace(/["<>\\`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function formatMetricValue(value, metric) {
  const num = Number(value) || 0;
  if (metric === "orderCount") {
    return `${Math.round(num)}`;
  }
  return `$${num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function buildSalesChartMarkdown(payload, chartType = "bar") {
  const summary = payload.summary || {};
  const breakdown = Array.isArray(payload.breakdown) ? payload.breakdown : [];
  const chart = payload.chart || {};
  const labels = Array.isArray(chart.labels) ? chart.labels : [];
  const datasets = Array.isArray(chart.datasets) ? chart.datasets : [];
  const primaryDataset = datasets[0] || { label: "Value", data: [] };
  const values = Array.isArray(primaryDataset.data)
    ? primaryDataset.data.map((v) => Number(v) || 0)
    : [];
  const metric = payload.metric || chart.metric || "totalSales";

  const lines = [
    `### ${chart.title || "Kamwo Sales Report"}`,
    "",
    `- **Orders:** ${summary.totalOrders ?? 0} | **Gross Sales:** ${formatMetricValue(summary.grossTotalSales, "totalSales")} | **AOV:** ${formatMetricValue(summary.averageOrderValue, "averageOrderValue")}`,
    `- **Subtotal:** ${formatMetricValue(summary.subtotalOrderPrice, "orderPrice")} | **Shipping:** ${formatMetricValue(summary.shippingTotal, "shipPrice")} | **Tax:** ${formatMetricValue(summary.taxTotal, "orderTax")} | **Retainer:** ${formatMetricValue(summary.retainerTotal, "orderRetainer")}`,
  ];

  if (summary.dateRange) {
    lines.push(
      `- **Date Range (${summary.dateRange.preset || "custom"}):** ${summary.dateRange.beginDate || "Beginning"} to ${summary.dateRange.endDate || "Now"}${summary.cancelledExcluded ? " *(cancelled/expired excluded)*" : ""}`
    );
  }

  if (labels.length === 0 || values.length === 0) {
    lines.push("", "_No data points available to plot a chart._");
    return lines.join("\n");
  }

  const maxChartPoints = 31;
  const chartLabels = labels
    .slice(0, maxChartPoints)
    .map((lbl) => `"${sanitizeChartText(lbl, 22) || "N/A"}"`);
  const chartValues = values.slice(0, maxChartPoints).map((v) => Number(v.toFixed(2)));
  const maxVal = Math.max(...chartValues, 0);
  const yMax = maxVal <= 0 ? 10 : Math.ceil(maxVal * 1.15);
  const safeTitle = sanitizeChartText(chart.title || "Kamwo Sales Report", 60);
  const safeYLabel = sanitizeChartText(chart.yLabel || primaryDataset.label || "Value", 24);

  lines.push("", "```mermaid", "xychart-beta");
  lines.push(`    title "${safeTitle}"`);
  lines.push(`    x-axis [${chartLabels.join(", ")}]`);
  lines.push(`    y-axis "${safeYLabel}" 0 --> ${yMax}`);
  if (chartType === "line") {
    lines.push(`    line [${chartValues.join(", ")}]`);
  } else if (chartType === "bar_and_line") {
    lines.push(`    bar [${chartValues.join(", ")}]`);
    lines.push(`    line [${chartValues.join(", ")}]`);
  } else {
    lines.push(`    bar [${chartValues.join(", ")}]`);
  }
  lines.push("```", "");

  const barWidth = 24;
  const peak = Math.max(...values, 0);
  lines.push("```text");
  for (let i = 0; i < breakdown.length; i += 1) {
    const row = breakdown[i];
    const lbl = sanitizeChartText(row.label || row.key || `Row ${i + 1}`, 22).padEnd(22, " ");
    const val = Number(row[metric]) || 0;
    const filled = peak > 0 ? Math.max(val > 0 ? 1 : 0, Math.round((val / peak) * barWidth)) : 0;
    const bar = "█".repeat(filled).padEnd(barWidth, " ");
    const formattedVal = formatMetricValue(val, metric);
    const extraOrders = metric === "orderCount" ? "" : ` (${row.orderCount ?? 0} orders)`;
    lines.push(`${lbl} | ${bar} ${formattedVal}${extraOrders}`);
  }
  lines.push("```");

  return lines.join("\n");
}

async function handleGetKamwoSalesReport(args = {}, config = {}) {
  const apiToken = resolveApiToken(config);
  if (!apiToken) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: "Missing API token: set KAMWO_SALES_REPORT_API_TOKEN or MCP_API_KEY.",
        },
      ],
    };
  }

  const apiUrl =
    config.salesReportApiUrl ||
    process.env.KAMWO_SALES_REPORT_API_URL ||
    DEFAULT_SALES_REPORT_API_URL;

  const limit = clampInt(args.limit, 31, 1, 100);
  const includeCancelled =
    args.includeCancelled === undefined
      ? undefined
      : String(Boolean(args.includeCancelled));
  const chartType = args.chartType || "bar";
  const includeChart = args.includeChart !== false;

  const paramMappings = [
    ["groupBy", args.groupBy],
    ["metric", args.metric],
    ["chartType", chartType],
    ["datePreset", args.datePreset],
    ["lastDays", args.lastDays],
    ["beginDate", args.beginDate],
    ["endDate", args.endDate],
    ["userId", args.userId ?? args.practitionerId],
    ["practitionerName", args.practitionerName],
    ["patientId", args.patientId],
    ["patientName", args.patientName],
    ["statusFilter", args.statusFilter],
    ["status", args.status],
    ["includeCancelled", includeCancelled],
    ["checkoutType", args.checkoutType],
    ["shipper", args.shipper],
    ["isBackorder", args.isBackorder],
  ];

  const url = new URL(apiUrl);
  url.searchParams.set("limit", String(limit));
  for (const [key, val] of paramMappings) {
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      url.searchParams.set(key, String(val).trim());
    }
  }

  const logError =
    config.logError || ((msg, err) => console.error(`[mcp01] ${msg}`, err));

  try {
    const payload = await fetchKamwoApiJson(
      url,
      apiToken,
      config,
      "Generating Kamwo sales report"
    );

    const content = [
      {
        type: "text",
        text: JSON.stringify(
          {
            status: payload.status,
            message: payload.message,
            groupBy: payload.groupBy,
            metric: payload.metric,
            count: payload.count,
            limit: payload.limit ?? limit,
            summary: payload.summary,
            breakdown: payload.breakdown,
            chart: payload.chart,
          },
          null,
          2
        ),
      },
    ];

    if (includeChart) {
      content.push({
        type: "text",
        text: buildSalesChartMarkdown(payload, payload.chart?.chartType || chartType),
      });
    }

    return { content };
  } catch (err) {
    logError("Failed in get_kamwo_sales_report", err.message);
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Failed in get_kamwo_sales_report: ${err.message}`,
        },
      ],
    };
  }
}

async function handleGetKamwoAdminRegistration(args = {}, config = {}) {
  const apiUrl =
    config.adminRegistrationApiUrl ||
    process.env.KAMWO_ADMIN_REGISTRATION_API_URL ||
    DEFAULT_ADMIN_REGISTRATION_API_URL;

  return runKamwoListQuery({
    apiUrl,
    paramMappings: [
      ["registrationId", args.registrationId],
      ["status", args.status],
      ["search", args.search],
      ["firstName", args.firstName],
      ["lastName", args.lastName],
      ["email", args.email],
      ["phone", args.phone],
      ["userType", args.userType],
      ["profession", args.profession],
      ["licenseNumber", args.licenseNumber],
      ["issuingState", args.issuingState],
      ["state", args.state],
      ["schoolName", args.schoolName],
      ["npi", args.npi],
      ["hasNote", args.hasNote],
      ["sortBy", args.sortBy],
      ["sortOrder", args.sortOrder],
    ],
    args,
    config,
    toolName: "get_kamwo_admin_registration",
    actionLabel: "Retrieving Kamwo admin registrations",
    resultKey: "registrations",
  });
}

export async function executeToolCall(name, args = {}, config = {}) {
  const log = config.log || ((msg) => console.error(`[mcp01] ${msg}`));
  const logError =
    config.logError || ((msg, err) => console.error(`[mcp01] ${msg}`, err));

  if (name === "get_kamwo_escript_info") {
    const section = args?.section || "all";
    let resultData = KAMWO_ESCRIPT_PORTAL_DATA;

    if (section === "services" || section === "portals") {
      resultData = { portalServices: KAMWO_ESCRIPT_PORTAL_DATA.portalServices };
    } else if (section === "contact") {
      resultData = {
        organization: KAMWO_ESCRIPT_PORTAL_DATA.organization,
        headquarters: KAMWO_ESCRIPT_PORTAL_DATA.headquarters,
      };
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(resultData, null, 2),
        },
      ],
    };
  }

  if (name === "search_kamwo_products") {
    return handleSearchKamwoProducts(args, config);
  }

  if (name === "search_kamwo_patients") {
    return handleSearchKamwoPatients(args, config);
  }

  if (name === "search_kamwo_practitioners") {
    return handleSearchKamwoPractitioners(args, config);
  }

  if (name === "search_kamwo_orders") {
    return handleSearchKamwoOrders(args, config);
  }

  if (name === "get_kamwo_brands") {
    return handleGetKamwoBrands(args, config);
  }

  if (name === "get_kamwo_formulas") {
    return handleGetKamwoFormulas(args, config);
  }

  if (name === "get_kamwo_coupons") {
    return handleGetKamwoCoupons(args, config);
  }

  if (name === "get_kamwo_sales_report") {
    return handleGetKamwoSalesReport(args, config);
  }

  if (name === "get_kamwo_admin_registration") {
    return handleGetKamwoAdminRegistration(args, config);
  }

  if (name === "fetch_kamwo_page" || name === "fetch_google_html") {
    try {
      const defaultUrl =
        name === "fetch_kamwo_page"
          ? "https://kamwo.com/escript/index.html"
          : "https://www.google.com";
      const defaultFilename =
        name === "fetch_kamwo_page" ? "kamwo_escript.html" : "google.html";

      const url = args?.url || defaultUrl;
      const filename = path.basename(args?.filename || defaultFilename);

      let targetDir = config.targetDir || process.cwd();
      try {
        await fs.mkdir(targetDir, { recursive: true });
      } catch {
        targetDir = process.cwd();
      }
      const outputPath = path.join(targetDir, filename);

      log(`Fetching webpage: ${url}`);

      const response = await fetch(url, {
        headers: {
          "User-Agent": DEFAULT_USER_AGENT,
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
        signal: AbortSignal.timeout(30000),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to fetch ${url}: HTTP ${response.status} ${response.statusText}`
        );
      }

      const htmlContent = await response.text();
      await fs.writeFile(outputPath, htmlContent, "utf-8");

      log(`Saved ${htmlContent.length} bytes to ${outputPath}`);

      return {
        content: [
          {
            type: "text",
            text: `Successfully fetched HTML from ${url} (HTTP ${response.status}).\nSaved ${htmlContent.length} bytes to:\n${outputPath}\n\nTitle / Preview:\n${htmlContent.slice(0, 350)}...`,
          },
        ],
      };
    } catch (err) {
      logError(`Failed in ${name}`, err.message);
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Failed to fetch webpage: ${err.message}`,
          },
        ],
      };
    }
  }

  throw new Error(`Unknown tool: ${name}`);
}
