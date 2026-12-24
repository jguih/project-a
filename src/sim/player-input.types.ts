export type PlayerInputAction = 'click-on-shield';

export type PlayerInputEvent = {
  action: PlayerInputAction;
  seq: number;
  receivedAt: number;
};
