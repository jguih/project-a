export type PlayerInputAction = 'click-on-shield';

export type PlayerActionPayload = {
  action: PlayerInputAction;
};

export type PlayerInputEvent = {
  action: PlayerInputAction;
  seq: number;
  receivedAt: number;
};
