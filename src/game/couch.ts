import { COOKS } from '../engine/rules';
import { padIndex, pads, type Device } from './controls';

export interface CouchSeat { id: string; device: Device; cook: number }

/** The players sharing this screen. The first seat is the main player, who runs the menus. */
export class Couch {
  seats: CouchSeat[] = [];
  private next = 1;

  get main(): CouchSeat | undefined { return this.seats[0]; }
  has(d: Device) { return this.seats.some(s => s.device === d); }

  join(device: Device, wanted: number): boolean {
    if (this.seats.length >= 4 || this.has(device)) return false;
    const free = this.free();
    this.seats.push({ id: `s${this.next++}`, device, cook: free.includes(wanted) ? wanted : free[0] });
    return true;
  }
  /** If the main player leaves, the next one takes over. */
  leave(device: Device) { this.seats = this.seats.filter(s => s.device !== device); }

  turn(device: Device, by: 1 | -1) {
    const seat = this.seats.find(s => s.device === device);
    if (!seat) return;
    const next = Array.from({ length: COOKS }, (_, n) => (seat.cook + (n + 1) * by + 2 * COOKS) % COOKS).find(c => this.free().includes(c));
    if (next !== undefined) seat.cook = next;
  }
  private free() { return Array.from({ length: COOKS }, (_, c) => c).filter(c => !this.seats.some(s => s.cook === c)); }

  /** Players whose gamepad has been unplugged or has run flat. */
  unplugged(): CouchSeat[] {
    const here = new Set(pads().map(p => p.index));
    return this.seats.filter(s => padIndex(s.device) >= 0 && !here.has(padIndex(s.device)));
  }
}
