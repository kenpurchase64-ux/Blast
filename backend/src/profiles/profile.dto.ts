export class UpdateProfileDto {
  bio?: string;
  avatar_url?: string;
  role?: 'renter' | 'host' | 'delivery_partner' | 'manufacturer';
}
