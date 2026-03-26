import { supabase } from './supabase';

export const api = {

  // ✅ DRAWS
  draws: {
    list: async () => {
      const { data, error } = await supabase
        .from('draws')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Draws list error:', error);
        return [];
      }

      return data || [];
    },

    upcoming: async () => {
      const { data, error } = await supabase
        .from('draws')
        .select('*')
        .eq('status', 'scheduled')
        .limit(1)
        .single();

      if (error) {
        console.error('Upcoming draw error:', error);
        return null;
      }

      return data;
    }
  },

  // ✅ CHARITIES
  charities: {
    list: async () => {
      const { data, error } = await supabase
        .from('charities')
        .select('*');

      if (error) {
        console.error('Charities error:', error);
        return [];
      }

      return data || [];
    }
  },

  // ✅ SUBSCRIPTIONS (keep minimal for now)
  subscriptions: {
    checkout: async () => {
      return { url: "#" };
    }
  }
};