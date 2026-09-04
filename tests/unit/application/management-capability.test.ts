import { randomBytes } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only",()=>({}));

import { authorizeManagementCapability, managementHandleFromCookie } from "@/application/appointments/management-capability";
import { signCapabilityCookie, type BookingSecrets } from "@/infrastructure/security/booking-secrets";

const secrets:BookingSecrets={tokenPepper:randomBytes(32),idempotencyPepper:randomBytes(32),envelopeKeys:new Map(),activeEnvelopeKeyVersion:"v1",capabilitySigningKey:randomBytes(32)};

describe("management capability handles",()=>{
  it("binds one clean URL handle to exactly one signed capability",()=>{
    const now=new Date("2026-09-03T12:00:00Z");
    const capability=signCapabilityCookie({capabilityVersion:"booking-cap/v1",tokenRef:"token-a",tokenVersion:1,appointmentVersion:1,expiresAtEpochSeconds:Math.floor(now.getTime()/1000)+600},secrets.capabilitySigningKey);
    const handle=managementHandleFromCookie(capability,secrets,now);
    expect(authorizeManagementCapability(capability,secrets,now,handle)).toEqual({tokenRef:"token-a",tokenVersion:1});
    expect(()=>authorizeManagementCapability(capability,secrets,now,"x".repeat(24))).toThrow(expect.objectContaining({code:"MANAGEMENT_LINK_INVALID",status:404}));
  });
});
