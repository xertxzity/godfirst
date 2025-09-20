const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// Profile persistence
const PROFILES_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(PROFILES_DIR)) {
  fs.mkdirSync(PROFILES_DIR, { recursive: true });
}

function saveProfile(accountId) {
  try {
    const profilePath = path.join(PROFILES_DIR, `${accountId}.json`);
    fs.writeFileSync(profilePath, JSON.stringify(mem.profiles[accountId], null, 2));
    console.log(`[PERSISTENCE] Saved profile for ${accountId}`);
  } catch (error) {
    console.error(`[PERSISTENCE] Failed to save profile for ${accountId}:`, error);
  }
}

function loadProfile(accountId) {
  try {
    const profilePath = path.join(PROFILES_DIR, `${accountId}.json`);
    if (fs.existsSync(profilePath)) {
      const data = fs.readFileSync(profilePath, 'utf8');
      mem.profiles[accountId] = JSON.parse(data);
      console.log(`[PERSISTENCE] Loaded profile for ${accountId}`);
      return true;
    }
  } catch (error) {
    console.error(`[PERSISTENCE] Failed to load profile for ${accountId}:`, error);
  }
  return false;
}

// In-memory storage for profiles
const mem = {
  profiles: {}
};

function ensureAccount(accountId){
  if (mem.profiles[accountId]) return;

  // Try to load existing profile from disk first
  if (loadProfile(accountId)) return;

  // Create new profile with ONLY default Season 11 items (no fake cosmetics)
  mem.profiles[accountId] = {
    rvn: { athena: 1, common_core: 1, common_public: 1 },
    items: {
      common_core: {
        "Currency:MtxGiveaway": { templateId: "Currency:MtxGiveaway", attributes:{ platform:"EpicPC" }, quantity: 10000 }
      },
      common_public: {},
      athena: {
        // ONLY default skins - no extra cosmetics
        "AthenaCharacter:CID_001_Athena_Commando_F_Default": {
          templateId: "AthenaCharacter:CID_001_Athena_Commando_F_Default",
          attributes: { item_seen: true, favorite: false },
          quantity: 1
        },
        "AthenaCharacter:CID_001_Athena_Commando_M_Default": {
          templateId: "AthenaCharacter:CID_001_Athena_Commando_M_Default",
          attributes: { item_seen: true, favorite: false },
          quantity: 1
        },
        // Only default pickaxe
        "AthenaPickaxe:DefaultPickaxe": {
          templateId: "AthenaPickaxe:DefaultPickaxe",
          attributes: { item_seen: true, favorite: false },
          quantity: 1
        },
        // Basic cosmetic locker - essential for game to work
        "CosmeticLocker:cosmeticlocker_athena": {
          templateId: "CosmeticLocker:cosmeticlocker_athena",
          attributes: {
            locker_slots_data: {
              slots: {
                Character: { items: ["AthenaCharacter:CID_001_Athena_Commando_F_Default"], activeVariants: [] },
                Pickaxe: { items: ["AthenaPickaxe:DefaultPickaxe"], activeVariants: [] },
                Backpack: { items: [], activeVariants: [] },
                Glider: { items: [], activeVariants: [] },
                Contrail: { items: [], activeVariants: [] },
                MusicPack: { items: [], activeVariants: [] },
                LoadingScreen: { items: [], activeVariants: [] },
                Dance: { items: [], activeVariants: [] },
                ItemWrap: { items: [], activeVariants: [] }
              }
            },
            banner_icon_template: "HomebaseBannerIcon:BRSeason01",
            banner_color_template: "HomebaseBannerColor:DefaultColor1",
            use_count: 0,
            locker_name: "Default",
            active_tag: "CosmeticLocker:cosmeticlocker_athena"
          },
          quantity: 1
        }
      }
    },
    stats: {
      attributes: {
        season_num: 11,
        level: 1,
        xp: 0,
        battlepass_purchased: false,
        battlepass_tier: 1,
        favorite_character: "CID_001_Athena_Commando_F_Default",
        favorite_backpack: "",
        favorite_pickaxe: "DefaultPickaxe",
        favorite_glider: "",
        favorite_dance: [],
        favorite_itemwraps: [],
        favorite_loadout: "cosmeticlocker_athena",
        use_random_loadout: false,
        use_random_character: false
      }
    }
  };
}

function fullUpdate(accountId, profileId) {
  ensureAccount(accountId);

  const now = new Date().toISOString();
  const p = mem.profiles[accountId];

  p.items[profileId] ||= {};
  p.stats ||= {};
  const rvn = ++p.rvn[profileId];

  const profileObj = {
    _id: accountId,
    created: now,
    updated: now,
    rvn,
    wipeNumber: 1,
    accountId,
    profileId,
    version: "no_version",
    items: p.items[profileId],
    stats: { attributes: p.stats },
    commandRevision: rvn
  };

  saveProfile(accountId);

  return {
    profileRevision: rvn,
    profileId,
    profileChangesBaseRevision: rvn - 1,
    profileChanges: [{ changeType: "fullProfileUpdate", profile: profileObj }],
    profileCommandRevision: rvn,
    serverTime: now,
    responseVersion: 1
  };
}

// ===== Profile =====
router.post('/fortnite/api/game/v2/profile/:accountId/client/QueryProfile', (req, res) => {
  const { accountId } = req.params;
  const profileId = (req.query.profileId || 'athena').toLowerCase();
  return res.json(fullUpdate(accountId, profileId));
});

// ===== GetBattlePassCustomization (Season 11 Battle Pass) =====
router.post('/fortnite/api/game/v2/profile/:accountId/client/GetBattlePassCustomization', (req, res) => {
    const { accountId } = req.params;
    const { profileId, rvn } = req.query;
    console.log(`GetBattlePassCustomization for ${accountId} (profileId: ${profileId}, rvn: ${rvn})`);

    ensureAccount(accountId);
    const purchased = !!mem.profiles[accountId].stats.battlepass_purchased;
    const earned = mem.profiles[accountId].stats.battlepass_tier || 1;

    // Response with Season 11 data
    res.json({
        profileRevision: parseInt(rvn) || 1,
        profileId: profileId || "athena",
        profileChangesBaseRevision: parseInt(rvn) || 1,
        profileChanges: [{
            changeType: "fullProfileUpdate",
            profile: {
                _id: accountId,
                created: new Date().toISOString(),
                updated: new Date().toISOString(),
                rvn: parseInt(rvn) || 1,
                wipeNumber: 1,
                accountId: accountId,
                profileId: profileId || "athena",
                version: "no_version",
                stats: {
                    attributes: {
                        season_num: 11,
                        battle_pass: {
                            version: "battle_pass_v2",
                            purchased: purchased,
                            last_paid_tiers: 0,
                            selected_page: 0,
                            earned_tiers: earned,
                            active_page: 0,
                            purchase_warning: false
                        }
                    }
                },
                items: {
                    // Battle pass rewards for Season 11 - ONLY legitimate default items
                    "battlepass:season11": {
                        templateId: "Currency:athenaseasonxpboost",
                        attributes: { tierGroup: "free", tier: 1 }
                    },
                    // Free tier rewards - default skins only
                    "AthenaCharacter:CID_001_Athena_Commando_F_Default": {
                        templateId: "AthenaCharacter:CID_001_Athena_Commando_F_Default",
                        attributes: {
                            tierGroup: "free",
                            tier: 1,
                            item_seen: true,
                            favorite: false
                        },
                        quantity: 1
                    },
                    "AthenaCharacter:CID_001_Athena_Commando_M_Default": {
                        templateId: "AthenaCharacter:CID_001_Athena_Commando_M_Default",
                        attributes: {
                            tierGroup: "free",
                            tier: 1,
                            item_seen: true,
                            favorite: false
                        },
                        quantity: 1
                    },
                    "AthenaPickaxe:DefaultPickaxe": {
                        templateId: "AthenaPickaxe:DefaultPickaxe",
                        attributes: {
                            tierGroup: "free",
                            tier: 2,
                            item_seen: true,
                            favorite: false
                        },
                        quantity: 1
                    }
                },
                commandRevision: 1
            }
        }],
        profileCommandRevision: 1,
        serverTime: new Date().toISOString(),
        responseVersion: 1
    });
});

// ===== EquipBattleRoyaleCustomization (allows applying skins) =====
router.post('/fortnite/api/game/v2/profile/:accountId/client/EquipBattleRoyaleCustomization', (req, res) => {
  try {
    const { accountId } = req.params;
    const { profileId } = req.query;         // should be "athena"
    const expectedRvn = Number(req.query.rvn);

    // --- load + scaffold profile ---
    ensureAccount(accountId);
    const profile = mem.profiles[accountId];

    // base fields
    profile.items          ??= {};
    profile.stats          ??= {};
    profile.stats.attributes ??= {};
    profile.rvn            ??= { athena: 1, common_core: 1, common_public: 1 };
    profile.commandRevision ??= profile.rvn[profileId || 'athena'];

    // ensure locker exists
    const LOCKER_ID = 'cosmeticlocker_athena';
    profile.items[LOCKER_ID] ??= {
      templateId: 'CosmeticLocker:cosmeticlocker_athena',
      attributes: {},
      quantity: 1,
    };
    const locker = profile.items[LOCKER_ID];

    // ensure locker attributes exist
    locker.attributes                       ??= {};
    locker.attributes.item_seen             ??= true;
    locker.attributes.favorite              ??= false;
    locker.attributes.banner_icon_template  ??= 'HomebaseBannerIcon:BRSeason01';
    locker.attributes.banner_color_template ??= 'HomebaseBannerColor:DefaultColor1';
    locker.attributes.locker_name           ??= 'Default';
    locker.attributes.locker_slots_data     ??= { slots: {} };

    const slots = locker.attributes.locker_slots_data.slots;

    // --- read client request safely ---
    // Client usually sends: { slotName, itemToSlot: { templateId } } or { category, itemToSlot, slotIndex, variantUpdates }
    const body = req.body || {};
    const category       = body.category || body.slotName || 'Character';
    const itemToSlotObj  = body.itemToSlot;
    const itemToSlot     = typeof itemToSlotObj === 'string' ? itemToSlotObj : itemToSlotObj?.templateId || '';
    const slotIndex      = Number.isInteger(body.slotIndex) ? body.slotIndex : body.indexWithinSlot || 0;
    const variantUpdates = Array.isArray(body.variantUpdates) ? body.variantUpdates : [];

    // Debug logging
    console.log('[EquipBR] body =', JSON.stringify(req.body, null, 2));
    console.log('[EquipBR] parsed -> category:', category, 'itemToSlot:', itemToSlot, 'slotIndex:', slotIndex);

    // Validate slot-to-templateId prefix mapping
    const slotPrefixMap = {
      Character: 'AthenaCharacter:',
      Backpack: 'AthenaBackpack:',
      Pickaxe: 'AthenaPickaxe:',
      Glider: 'AthenaGlider:',
      SkyDiveContrail: 'AthenaSkyDiveContrail:',
      Contrail: 'AthenaSkyDiveContrail:',
      MusicPack: 'AthenaMusicPack:',
      LoadingScreen: 'AthenaLoadingScreen:',
      Dance: 'AthenaDance:',
      ItemWrap: 'AthenaItemWrap:'
    };

    // Check if templateId has correct prefix for this slot
    const expectedPrefix = slotPrefixMap[category];
    if (itemToSlot && expectedPrefix && !itemToSlot.startsWith(expectedPrefix)) {
      console.log(`Invalid item for slot: ${category} slot expects ${expectedPrefix}* but got ${itemToSlot}`);
      // Allow it anyway for flexibility, just log the warning
    }

    // Check if item exists in inventory before equipping
    const entry = itemToSlot ? profile.items?.[itemToSlot] : null;

    if (itemToSlot && (!entry || !entry.attributes)) {
      console.log(`Item not owned: ${itemToSlot}, auto-granting...`);

      // Auto-grant the item to avoid crash
      profile.items[itemToSlot] = {
        templateId: itemToSlot,
        attributes: { item_seen: true, favorite: false },
        quantity: 1
      };
    }

    // create the target slot if missing
    slots[category] ??= { items: [], activeVariants: [] };
    if (!Array.isArray(slots[category].items)) slots[category].items = [];

    // apply selection
    slots[category].items[slotIndex] = itemToSlot;

    // handle variants properly
    if (Array.isArray(variantUpdates) && variantUpdates.length) {
      slots[category].activeVariants = variantUpdates.map(v => ({
        channel: v.channel,
        active: v.active,
        owned: v.owned ?? [],
      }));
    } else {
      slots[category].activeVariants = [];
    }

    // Debug: log what we're writing
    console.log('[EquipBR] writing ->', category, slotIndex, '=', slots[category]?.items?.[slotIndex], 'lockerId: cosmeticlocker_athena');

    // Make this locker the active/favorite loadout
    const stats = profile.stats.attributes;
    stats.favorite_loadout = 'cosmeticlocker_athena';
    stats.use_random_loadout = false;
    stats.use_random_character = false;

    console.log('[EquipBR] set active loadout -> favorite_loadout: cosmeticlocker_athena, use_random_loadout: false');

    // --- RVN bookkeeping ---
    const currentRvn = profile.rvn[profileId || 'athena'] || 1;
    if (Number.isFinite(expectedRvn) && currentRvn !== expectedRvn) {
      return res.status(409).json({
        errorCode: 'errors.com.epicgames.mcp.profile_revision_mismatch',
        message:   `Expected rvn ${expectedRvn} but server has ${currentRvn}`,
      });
    }

    const baseRev = currentRvn;
    profile.rvn[profileId || 'athena'] += 1;
    profile.commandRevision = profile.rvn[profileId || 'athena'];

    saveProfile(accountId);

    // --- proper MCP envelope with itemAttrChanged for locker and stat changes ---
    const envelope = {
      profileRevision: profile.rvn[profileId || 'athena'],
      profileId: profileId || 'athena',
      profileChangesBaseRevision: baseRev,
      profileChanges: [
        {
          changeType: 'itemAttrChanged',
          itemId: 'cosmeticlocker_athena',
          attributeName: 'locker_slots_data',
          attributeValue: locker.attributes.locker_slots_data,
        },
        {
          changeType: 'statModified',
          name: 'favorite_loadout',
          value: 'cosmeticlocker_athena'
        },
        {
          changeType: 'statModified',
          name: 'use_random_loadout',
          value: false
        },
        {
          changeType: 'statModified',
          name: 'use_random_character',
          value: false
        }
      ],
      profileCommandRevision: profile.commandRevision,
      serverTime: new Date().toISOString(),
      responseVersion: 1,
    };

    return res.status(200).json(envelope);
  } catch (err) {
    console.error('EquipBattleRoyaleCustomization error:', err);

    // NEVER send non-JSON to the client here
    return res.status(200).json({
      profileRevision: 0,
      profileId: 'athena',
      profileChangesBaseRevision: 0,
      profileChanges: [],
      profileCommandRevision: 0,
      serverTime: new Date().toISOString(),
      responseVersion: 1,
      errorCode: 'errors.com.epicgames.mcpprofilegroup.internal_server_error',
      message: 'EquipBattleRoyaleCustomization failed',
    });
  }
});

// Set battle royale banner endpoint
router.post('/fortnite/api/game/v2/profile/:accountId/client/SetBattleRoyaleBanner', (req, res) => {
    res.json({
        "profileRevision": 2,
        "profileId": "athena",
        "profileChangesBaseRevision": 1,
        "profileChanges": [
            {
                "changeType": "statModified",
                "name": "banner_icon",
                "value": req.body.bannerIconId || "standardbanner1"
            },
            {
                "changeType": "statModified",
                "name": "banner_color",
                "value": req.body.bannerColorId || "defaultcolor1"
            }
        ],
        "profileCommandRevision": 2,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// Equip battle royale customization endpoint
router.post('/fortnite/api/game/v2/profile/:accountId/client/EquipBattleRoyaleCustomization', (req, res) => {
    res.json({
        "profileRevision": 3,
        "profileId": "athena",
        "profileChangesBaseRevision": 2,
        "profileChanges": [
            {
                "changeType": "statModified",
                "name": "favorite_" + req.body.category || "character",
                "value": req.body.itemToSlot || "CID_001_Athena_Commando_F_Default"
            }
        ],
        "profileCommandRevision": 3,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// Get profile endpoint
router.post('/fortnite/api/game/v2/profile/:accountId/client/:operation', (req, res) => {
    const operation = req.params.operation;

    // Handle different profile operations
    let profileChanges = [];

    switch (operation) {
        case 'QueryProfile':
            profileChanges = [];
            break;
        case 'SetBattleRoyaleBanner':
            profileChanges = [
                {
                    "changeType": "statModified",
                    "name": "banner_icon",
                    "value": req.body.bannerIconId || "standardbanner1"
                },
                {
                    "changeType": "statModified",
                    "name": "banner_color",
                    "value": req.body.bannerColorId || "defaultcolor1"
                }
            ];
            break;
        case 'EquipBattleRoyaleCustomization':
            profileChanges = [
                {
                    "changeType": "statModified",
                    "name": "favorite_" + (req.body.category || "character"),
                    "value": req.body.itemToSlot || "CID_001_Athena_Commando_F_Default"
                }
            ];
            break;
        default:
            profileChanges = [];
    }

    res.json({
        "profileRevision": Math.floor(Math.random() * 100) + 1,
        "profileId": "athena",
        "profileChangesBaseRevision": 0,
        "profileChanges": profileChanges,
        "profileCommandRevision": Math.floor(Math.random() * 100) + 1,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// Campaign profile endpoint
router.post('/fortnite/api/game/v2/profile/:accountId/campaign/client/:operation', (req, res) => {
    res.json({
        "profileRevision": Math.floor(Math.random() * 100) + 1,
        "profileId": "campaign",
        "profileChangesBaseRevision": 0,
        "profileChanges": [],
        "profileCommandRevision": Math.floor(Math.random() * 100) + 1,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// Common core profile endpoint
router.post('/fortnite/api/game/v2/profile/:accountId/common_core/client/:operation', (req, res) => {
    res.json({
        "profileRevision": Math.floor(Math.random() * 100) + 1,
        "profileId": "common_core",
        "profileChangesBaseRevision": 0,
        "profileChanges": [],
        "profileCommandRevision": Math.floor(Math.random() * 100) + 1,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// Collection book profile endpoint
router.post('/fortnite/api/game/v2/profile/:accountId/collection_book_people0/client/:operation', (req, res) => {
    res.json({
        "profileRevision": Math.floor(Math.random() * 100) + 1,
        "profileId": "collection_book_people0",
        "profileChangesBaseRevision": 0,
        "profileChanges": [],
        "profileCommandRevision": Math.floor(Math.random() * 100) + 1,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// Collection book schematics endpoint
router.post('/fortnite/api/game/v2/profile/:accountId/collection_book_schematics0/client/:operation', (req, res) => {
    res.json({
        "profileRevision": Math.floor(Math.random() * 100) + 1,
        "profileId": "collection_book_schematics0",
        "profileChangesBaseRevision": 0,
        "profileChanges": [],
        "profileCommandRevision": Math.floor(Math.random() * 100) + 1,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// Theater0 profile endpoint
router.post('/fortnite/api/game/v2/profile/:accountId/theater0/client/:operation', (req, res) => {
    res.json({
        "profileRevision": Math.floor(Math.random() * 100) + 1,
        "profileId": "theater0",
        "profileChangesBaseRevision": 0,
        "profileChanges": [],
        "profileCommandRevision": Math.floor(Math.random() * 100) + 1,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// Metadata profile endpoint
router.post('/fortnite/api/game/v2/profile/:accountId/metadata/client/:operation', (req, res) => {
    res.json({
        "profileRevision": Math.floor(Math.random() * 100) + 1,
        "profileId": "metadata",
        "profileChangesBaseRevision": 0,
        "profileChanges": [],
        "profileCommandRevision": Math.floor(Math.random() * 100) + 1,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

// Creative profile endpoint
router.post('/fortnite/api/game/v2/profile/:accountId/creative/client/:operation', (req, res) => {
    res.json({
        "profileRevision": Math.floor(Math.random() * 100) + 1,
        "profileId": "creative",
        "profileChangesBaseRevision": 0,
        "profileChanges": [],
        "profileCommandRevision": Math.floor(Math.random() * 100) + 1,
        "serverTime": new Date().toISOString(),
        "responseVersion": 1
    });
});

module.exports = router;
