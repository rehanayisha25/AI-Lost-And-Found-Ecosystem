import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding THE LOST & FOUND DETECTIVE database...");

  // Clear existing data in reverse dependency order
  await prisma.agentExecutionLog.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.adminAction.deleteMany();
  await prisma.recoveryRequest.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.verificationAnswer.deleteMany();
  await prisma.verificationQuestion.deleteMany();
  await prisma.aIMatch.deleteMany();
  await prisma.itemImage.deleteMany();
  await prisma.lostItem.deleteMany();
  await prisma.foundItem.deleteMany();
  await prisma.location.deleteMany();
  await prisma.user.deleteMany();

  const userPass = await bcrypt.hash("Demo@1234", 10);
  const adminPass = await bcrypt.hash("Admin@1234", 10);

  const rahul = await prisma.user.create({
    data: {
      name: "Rahul Reddy",
      email: "rahul.reddy@demo.in",
      passwordHash: userPass,
      phone: "+91-9848011223",
      role: "USER",
      emailVerified: true,
      city: "Hyderabad",
      state: "Telangana",
      language: "en",
    },
  });

  const priya = await prisma.user.create({
    data: {
      name: "Priya Sharma",
      email: "priya.sharma@demo.in",
      passwordHash: userPass,
      phone: "+91-9849022334",
      role: "USER",
      emailVerified: true,
      city: "Hyderabad",
      state: "Telangana",
      language: "en",
    },
  });

  const arjun = await prisma.user.create({
    data: {
      name: "Arjun Sharma",
      email: "arjun.sharma@demo.in",
      passwordHash: userPass,
      phone: "+91-9900133445",
      role: "USER",
      emailVerified: true,
      city: "Bengaluru",
      state: "Karnataka",
      language: "en",
    },
  });

  const ananya = await prisma.user.create({
    data: {
      name: "Ananya Reddy",
      email: "ananya.reddy@demo.in",
      passwordHash: userPass,
      phone: "+91-9840044556",
      role: "USER",
      emailVerified: true,
      city: "Chennai",
      state: "Tamil Nadu",
      language: "te",
    },
  });

  const vikram = await prisma.user.create({
    data: {
      name: "Vikram Singh",
      email: "vikram.singh@demo.in",
      passwordHash: userPass,
      phone: "+91-9811055667",
      role: "USER",
      emailVerified: true,
      city: "Delhi",
      state: "Delhi",
      language: "hi",
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: "Kavya Nair (Admin)",
      email: "admin@lostfound.in",
      passwordHash: adminPass,
      phone: "+91-9000000001",
      role: "ADMIN",
      emailVerified: true,
      city: "Hyderabad",
      state: "Telangana",
      language: "en",
    },
  });

  // Locations across India
  const locHydHitec = await prisma.location.create({
    data: {
      state: "Telangana",
      city: "Hyderabad",
      district: "Rangareddy",
      pincode: "500081",
      addressHint: "Near HITEC City Metro Station",
      latitude: 17.4435,
      longitude: 78.3772,
    },
  });

  const locHydMadhapur = await prisma.location.create({
    data: {
      state: "Telangana",
      city: "Hyderabad",
      district: "Rangareddy",
      pincode: "500081",
      addressHint: "Madhapur Main Road Bus Stop",
      latitude: 17.4483,
      longitude: 78.3915,
    },
  });

  const locBlrMgRoad = await prisma.location.create({
    data: {
      state: "Karnataka",
      city: "Bengaluru",
      district: "Bengaluru Urban",
      pincode: "560001",
      addressHint: "MG Road Metro Concourse",
      latitude: 12.9756,
      longitude: 77.6066,
    },
  });

  const locMumBkc = await prisma.location.create({
    data: {
      state: "Maharashtra",
      city: "Mumbai",
      district: "Mumbai Suburban",
      pincode: "400051",
      addressHint: "Bandra Kurla Complex Food Court",
      latitude: 19.0653,
      longitude: 72.8682,
    },
  });

  const locDelRajiv = await prisma.location.create({
    data: {
      state: "Delhi",
      city: "Delhi",
      district: "New Delhi",
      pincode: "110001",
      addressHint: "Rajiv Chowk Metro Gate 4",
      latitude: 28.6328,
      longitude: 77.2197,
    },
  });

  const locCheCentral = await prisma.location.create({
    data: {
      state: "Tamil Nadu",
      city: "Chennai",
      district: "Chennai",
      pincode: "600003",
      addressHint: "Chennai Central Railway Concourse",
      latitude: 13.0827,
      longitude: 80.2755,
    },
  });

  const locVjaJunction = await prisma.location.create({
    data: {
      state: "Andhra Pradesh",
      city: "Vijayawada",
      district: "NTR",
      pincode: "520001",
      addressHint: "Vijayawada Junction Platform 1",
      latitude: 16.5186,
      longitude: 80.6199,
    },
  });

  const locVizagBeach = await prisma.location.create({
    data: {
      state: "Andhra Pradesh",
      city: "Visakhapatnam",
      district: "Visakhapatnam",
      pincode: "530002",
      addressHint: "RK Beach Promenade",
      latitude: 17.7143,
      longitude: 83.3236,
    },
  });

  // 1. Primary Demo Pair: Rahul's Lost Black Backpack & Priya's Found Black Backpack
  const lostBackpack = await prisma.lostItem.create({
    data: {
      userId: rahul.id,
      locationId: locHydHitec.id,
      title: "Black Wildcraft Laptop Backpack",
      category: "Backpacks",
      description:
        "Black Wildcraft 32L laptop backpack with two front zip pockets, reflective strip, and padded shoulder straps. Lost near HITEC City Metro exit.",
      brand: "Wildcraft",
      colour: "Black",
      identifyingFeatures:
        "Blue ISRO keychain on side zipper, silver MacBook charger and Hyderabad Metro card inside front pocket.",
      rewardAmount: 1500,
      lostDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      approximateTime: "06:30 PM",
      status: "POTENTIAL_MATCH",
      aiAnalysisJson: JSON.stringify({
        visualTags: ["black", "wildcraft", "backpack", "laptop", "reflective", "zipper"],
        dominantColours: ["black"],
        source: "fallback",
      }),
      images: {
        create: [
          {
            url: "/demo/black-backpack.svg",
            altText: "Black Wildcraft Laptop Backpack",
            isPrimary: true,
          },
        ],
      },
    },
  });

  const foundBackpack = await prisma.foundItem.create({
    data: {
      userId: priya.id,
      locationId: locHydMadhapur.id,
      title: "Black Laptop Backpack Found at Madhapur",
      category: "Backpacks",
      description:
        "Found a black Wildcraft backpack with reflective strip near Madhapur bus stop / HITEC metro stretch. Kept safely at office security desk.",
      brand: "Wildcraft",
      colour: "Black",
      visibleCharacteristics: "Black fabric, reflective front piping, 2 main compartments",
      privateCharacteristics: "Blue ISRO keychain attached to side zip, metro card inside front pocket",
      contactPreference: "IN_APP_ONLY",
      foundDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      approximateTime: "07:15 PM",
      status: "POTENTIAL_MATCH",
      aiAnalysisJson: JSON.stringify({
        visualTags: ["black", "wildcraft", "backpack", "laptop", "reflective"],
        dominantColours: ["black"],
        source: "fallback",
      }),
      images: {
        create: [
          {
            url: "/demo/black-backpack.svg",
            altText: "Found Black Wildcraft Backpack",
            isPrimary: true,
          },
        ],
      },
    },
  });

  // Create the AI Match + Verification Questions + Notification + RecoveryRequest for the demo pair
  const demoMatch = await prisma.aIMatch.create({
    data: {
      lostItemId: lostBackpack.id,
      foundItemId: foundBackpack.id,
      overallScore: 91.4,
      imageScore: 88.5,
      textScore: 86.0,
      categoryScore: 100,
      colourBrandScore: 100,
      locationScore: 92,
      timeScore: 90,
      explanationJson: JSON.stringify([
        "Matching category: Backpacks",
        "Similar visual characteristics (88.5% visual overlap)",
        "Matching colour/brand (Black, Wildcraft)",
        "Compatible location: 1.6 km apart (Hyderabad)",
        "Compatible timeline (1 day difference)",
      ]),
      status: "NOTIFIED",
    },
  });

  await prisma.verificationQuestion.createMany({
    data: [
      {
        matchId: demoMatch.id,
        questionText: "What distinctive keychain or tag is attached to the side zipper?",
        expectedHint: "Blue ISRO keychain",
        isAiGenerated: true,
        orderIndex: 0,
      },
      {
        matchId: demoMatch.id,
        questionText: "Name one specific item kept inside the front zippered pocket.",
        expectedHint: "Hyderabad Metro card or silver laptop charger",
        isAiGenerated: true,
        orderIndex: 1,
      },
      {
        matchId: demoMatch.id,
        questionText: "Which metro station or area in Hyderabad were you commuting from?",
        expectedHint: "HITEC City Metro Station",
        isAiGenerated: true,
        orderIndex: 2,
      },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: rahul.id,
        matchId: demoMatch.id,
        type: "AI_MATCH",
        title: "Potential Match Found (91.4% AI Confidence)",
        message:
          "Priya Sharma reported a found Black Laptop Backpack in Hyderabad (1.6 km from HITEC City). Answer 3 private verification questions to claim.",
        isRead: false,
        channel: "IN_APP",
      },
      {
        userId: priya.id,
        matchId: demoMatch.id,
        type: "AI_MATCH",
        title: "Potential Owner Identified for Found Backpack",
        message:
          "AI matched your found Black Backpack with Rahul Reddy's lost report in Hyderabad. Ownership verification is pending.",
        isRead: false,
        channel: "IN_APP",
      },
    ],
  });

  await prisma.recoveryRequest.create({
    data: {
      matchId: demoMatch.id,
      ownerId: rahul.id,
      finderId: priya.id,
      status: "VERIFICATION_PENDING",
      meetupHub: "HITEC City Metro Station Help Desk",
      timelineJson: JSON.stringify([
        { step: "Report Submitted", completed: true, timestamp: new Date(Date.now() - 2 * 86400000).toISOString() },
        { step: "AI Matching", completed: true, timestamp: new Date(Date.now() - 1 * 86400000).toISOString() },
        { step: "Potential Match Found", completed: true, timestamp: new Date(Date.now() - 1 * 86400000).toISOString() },
        { step: "Verification Pending", completed: false, timestamp: null },
        { step: "Ownership Verified", completed: false, timestamp: null },
        { step: "Recovery Arranged", completed: false, timestamp: null },
        { step: "Successfully Recovered", completed: false, timestamp: null },
        { step: "Closed", completed: false, timestamp: null },
      ]),
    },
  });

  // 2. Additional Lost Items (Red markers on India Map)
  await prisma.lostItem.create({
    data: {
      userId: arjun.id,
      locationId: locBlrMgRoad.id,
      title: "Apple AirPods Pro (2nd Gen) in White Case",
      category: "Earbuds",
      description: "Lost white AirPods Pro charging case near MG Road Metro concourse during evening rush.",
      brand: "Apple",
      colour: "White",
      identifyingFeatures: "Small engraved initials 'AS' on the back of the case, navy silicone cover.",
      rewardAmount: 1000,
      lostDate: new Date(Date.now() - 3 * 86400000),
      approximateTime: "08:00 PM",
      status: "SUBMITTED",
      images: {
        create: [{ url: "/demo/earbuds.svg", altText: "White Earbuds Case", isPrimary: true }],
      },
    },
  });

  await prisma.lostItem.create({
    data: {
      userId: vikram.id,
      locationId: locDelRajiv.id,
      title: "Brown Leather Wallet with Metro Card",
      category: "Wallets",
      description: "Slim brown genuine leather bifold wallet dropped near Rajiv Chowk Gate 4.",
      brand: "Woodland",
      colour: "Brown",
      identifyingFeatures: "Contains a passport-size photo and a Delhi Metro Smart Card ending 4421.",
      lostDate: new Date(Date.now() - 4 * 86400000),
      approximateTime: "05:45 PM",
      status: "AI_MATCHING",
      images: {
        create: [{ url: "/demo/wallet.svg", altText: "Brown Leather Wallet", isPrimary: true }],
      },
    },
  });

  // 3. Additional Found Items (Green markers on India Map)
  await prisma.foundItem.create({
    data: {
      userId: ananya.id,
      locationId: locCheCentral.id,
      title: "Silver Titan Analog Watch",
      category: "Watches",
      description: "Found a silver metal-strap Titan wristwatch on bench near Chennai Central suburban gate.",
      brand: "Titan",
      colour: "Silver",
      visibleCharacteristics: "Round dial, stainless steel strap",
      privateCharacteristics: "Date window at 3 o'clock, minor scratch near 11",
      foundDate: new Date(Date.now() - 2 * 86400000),
      approximateTime: "11:20 AM",
      status: "SUBMITTED",
      images: {
        create: [{ url: "/demo/watch.svg", altText: "Silver Watch", isPrimary: true }],
      },
    },
  });

  await prisma.foundItem.create({
    data: {
      userId: priya.id,
      locationId: locMumBkc.id,
      title: "Samsung Galaxy Smartphone (Blue)",
      category: "Mobile Phones",
      description: "Found a blue Android phone in a clear case at BKC food court table.",
      brand: "Samsung",
      colour: "Blue",
      visibleCharacteristics: "Clear TPU back cover, lock screen active",
      privateCharacteristics: "Wallpaper shows Golden Temple, crack on bottom-left screen guard",
      foundDate: new Date(Date.now() - 1 * 86400000),
      approximateTime: "01:40 PM",
      status: "SUBMITTED",
      images: {
        create: [{ url: "/demo/phone.svg", altText: "Blue Smartphone", isPrimary: true }],
      },
    },
  });

  // 4. Recovered Pair (Blue marker on India Map & Recently Recovered showcase)
  const recoveredLost = await prisma.lostItem.create({
    data: {
      userId: ananya.id,
      locationId: locVjaJunction.id,
      title: "Tan Leather Laptop Messenger Bag",
      category: "Bags",
      description: "Tan messenger bag left near Vijayawada Junction waiting hall.",
      brand: "Da Milano",
      colour: "Tan",
      identifyingFeatures: "Brass buckle, college ID card inside",
      lostDate: new Date(Date.now() - 9 * 86400000),
      status: "RECOVERED",
      images: {
        create: [{ url: "/demo/wallet.svg", altText: "Tan Messenger Bag", isPrimary: true }],
      },
    },
  });

  const recoveredFound = await prisma.foundItem.create({
    data: {
      userId: rahul.id,
      locationId: locVizagBeach.id,
      title: "Tan Messenger Bag with Brass Buckle",
      category: "Bags",
      description: "Found at railway waiting area and handed over after verification.",
      brand: "Da Milano",
      colour: "Tan",
      visibleCharacteristics: "Tan leather, brass buckle",
      privateCharacteristics: "College ID card inside inner zip",
      foundDate: new Date(Date.now() - 8 * 86400000),
      status: "RECOVERED",
      images: {
        create: [{ url: "/demo/wallet.svg", altText: "Recovered Tan Bag", isPrimary: true }],
      },
    },
  });

  const recoveredMatch = await prisma.aIMatch.create({
    data: {
      lostItemId: recoveredLost.id,
      foundItemId: recoveredFound.id,
      overallScore: 94.2,
      imageScore: 91,
      textScore: 90,
      categoryScore: 100,
      colourBrandScore: 100,
      locationScore: 85,
      timeScore: 98,
      explanationJson: JSON.stringify([
        "Matching category: Bags",
        "Exact colour & brand match (Tan, Da Milano)",
        "Ownership verified via private ID card details",
      ]),
      status: "VERIFIED",
    },
  });

  await prisma.recoveryRequest.create({
    data: {
      matchId: recoveredMatch.id,
      ownerId: ananya.id,
      finderId: rahul.id,
      status: "RECOVERED",
      meetupHub: "Vijayawada Junction RPF Assistance Booth",
      scheduledAt: new Date(Date.now() - 6 * 86400000),
      handoverNotes: "Verified via student ID and handed over safely at RPF booth.",
      timelineJson: JSON.stringify([
        { step: "Report Submitted", completed: true, timestamp: new Date(Date.now() - 9 * 86400000).toISOString() },
        { step: "AI Matching", completed: true, timestamp: new Date(Date.now() - 8 * 86400000).toISOString() },
        { step: "Potential Match Found", completed: true, timestamp: new Date(Date.now() - 8 * 86400000).toISOString() },
        { step: "Verification Pending", completed: true, timestamp: new Date(Date.now() - 7 * 86400000).toISOString() },
        { step: "Ownership Verified", completed: true, timestamp: new Date(Date.now() - 7 * 86400000).toISOString() },
        { step: "Recovery Arranged", completed: true, timestamp: new Date(Date.now() - 6 * 86400000).toISOString() },
        { step: "Successfully Recovered", completed: true, timestamp: new Date(Date.now() - 6 * 86400000).toISOString() },
        { step: "Closed", completed: true, timestamp: new Date(Date.now() - 6 * 86400000).toISOString() },
      ]),
    },
  });

  // Seed Agent Execution Logs for Admin AI Monitoring
  const demoRunId = "run_seed_demo_hyderabad_01";
  await prisma.agentExecutionLog.createMany({
    data: [
      {
        orchestratorRunId: demoRunId,
        agentName: "AGENT 1 — IMAGE ANALYSIS",
        status: "COMPLETED",
        durationMs: 142,
        inputSummary: `LostItem:${lostBackpack.id}`,
        outputSummary: "Extracted 6 visual tags (black, wildcraft, backpack, laptop, reflective, zipper)",
      },
      {
        orchestratorRunId: demoRunId,
        agentName: "AGENT 2 — DESCRIPTION UNDERSTANDING",
        status: "COMPLETED",
        durationMs: 48,
        inputSummary: "Title: Black Wildcraft Laptop Backpack",
        outputSummary: "Parsed category=Backpacks, colour=Black, brand=Wildcraft",
      },
      {
        orchestratorRunId: demoRunId,
        agentName: "AGENT 3 — MATCHING AGENT",
        status: "COMPLETED",
        durationMs: 85,
        inputSummary: "Comparing against found reports",
        outputSummary: "Top match 91.4% confidence",
      },
      {
        orchestratorRunId: demoRunId,
        agentName: "AGENT 4 — LOCATION & TIME AGENT",
        status: "COMPLETED",
        durationMs: 31,
        inputSummary: "Hyderabad 500081",
        outputSummary: "Distance 1.6 km, 1 day gap",
      },
      {
        orchestratorRunId: demoRunId,
        agentName: "AGENT 5 — VERIFICATION AGENT",
        status: "COMPLETED",
        durationMs: 96,
        inputSummary: `Match:${demoMatch.id}`,
        outputSummary: "Generated 3 private ownership verification questions",
      },
      {
        orchestratorRunId: demoRunId,
        agentName: "AGENT 6 — NOTIFICATION AGENT",
        status: "COMPLETED",
        durationMs: 44,
        inputSummary: "Notify Rahul Reddy & Priya Sharma",
        outputSummary: "Dispatched 2 in-app notifications",
      },
      {
        orchestratorRunId: demoRunId,
        agentName: "AGENT 7 — RECOVERY COORDINATION AGENT",
        status: "COMPLETED",
        durationMs: 52,
        inputSummary: `Match:${demoMatch.id}`,
        outputSummary: "Initialized RecoveryRequest in VERIFICATION_PENDING",
      },
    ],
  });

  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      action: "SYSTEM_SEED",
      entityType: "Database",
      metadataJson: JSON.stringify({ note: "Seeded realistic Indian demo data" }),
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
