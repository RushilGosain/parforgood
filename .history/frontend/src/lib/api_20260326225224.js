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
        .maybeSingle(); // safer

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

  // ✅ SCORES (🔥 REQUIRED FIX)
  scores: {
    list: async () => {
      const { data, error } = await supabase
        .from('scores')
        .select('*')
        .order('played_on', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Scores list error:', error);
        return [];
      }

      return data || [];
    },

  add: async (body) => {
  const { data: userData } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('scores')
    .insert([{ ...body, user_id: userData.user.id }])
    .select()
    .single();

  if (error) throw error;
  return data;
},

    remove: async (id) => {
      const { error } = await supabase
        .from('scores')
        .delete()
        .eq('id', id);

      if (error) throw error;
    }
  },

  // ✅ WINNERS
  winners: {
    my: async () => {
      const { data, error } = await supabase
        .from('winners')
        .select('*, draws(*)');

      if (error) {
        console.error('Winners error:', error);
        return [];
      }

      return data || [];
    },

    proof: async (id, body) => {
      const { error } = await supabase
        .from('winners')
        .update(body)
        .eq('id', id);

      if (error) throw error;
    }
  },

  // ✅ SUBSCRIPTIONS (TEMP SAFE VERSION)
  subscriptions: {
    my: async () => {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*, charities(*)')
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Subscription error:', error);
        return null;
      }

      return data;
    },

    updateCharity: async (body) => {
      const { error } = await supabase
        .from('subscriptions')
        .update({
          charity_id: body.charityId,
          charity_pct: body.charityPct
        });

      if (error) throw error;
    },

    checkout: async ({ plan, charityPct }) => {
      // TEMP: replace later with Stripe backend
      console.log('Checkout:', plan, charityPct);
      return { url: "#" };
    },

    portal: async () => {
      return { url: "#" };
    }
  }
};