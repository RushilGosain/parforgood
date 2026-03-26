import { supabase } from './supabase';

// helper to get current user
const getUser = async () => {
  const { data } = await supabase.auth.getUser();
  return data?.user;
};

export const api = {

  // ✅ DRAWS
  draws: {
    list: async () => {
      const { data, error } = await supabase
        .from('draws')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error(error);
        return [];
      }

      return data || [];
    },

    upcoming: async () => {
      const { data, error } = await supabase
        .from('draws')
        .select('*')
        .eq('status', 'scheduled')
        .maybeSingle();

      if (error) {
        console.error(error);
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
        console.error(error);
        return [];
      }

      return data || [];
    }
  },
  checkout: async ({ plan, charityPct }) => {
  const res = await fetch('http://localhost:4000/api/checkout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ plan, charityPct })
  });

  const data = await res.json();
  return { url: data.url };
},

  // ✅ SCORES
  scores: {
    list: async () => {
      const user = await getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('scores')
        .select('*')
        .eq('user_id', user.id)
        .order('played_on', { ascending: false })
        .limit(5);

      if (error) {
        console.error(error);
        return [];
      }

      return data || [];
    },

    add: async (body) => {
      const user = await getUser();

      const { data, error } = await supabase
        .from('scores')
        .insert([{ ...body, user_id: user.id }])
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
      const user = await getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('winners')
        .select('*, draws(*)')
        .eq('user_id', user.id);

      if (error) {
        console.error(error);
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

  // ✅ SUBSCRIPTIONS
  subscriptions: {
    my: async () => {
      const user = await getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('subscriptions')
        .select('*, charities(*)')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error(error);
        return null;
      }

      return data;
    },

    updateCharity: async (body) => {
      const user = await getUser();

      const { error } = await supabase
        .from('subscriptions')
        .update({
          charity_id: body.charityId,
          charity_pct: body.charityPct
        })
        .eq('user_id', user.id);

      if (error) throw error;
    },

    checkout: async ({ plan, charityPct }) => {
      console.log('Checkout:', plan, charityPct);
      return { url: 'https://example.com/checkout' };
    },

    portal: async () => {
      return { url: 'https://example.com/portal' };
    }
  }
};